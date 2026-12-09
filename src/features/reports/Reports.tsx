import { useMemo, useState } from 'react';

import * as XLSX from 'xlsx';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import { db } from '../../db/database';

import type {
  Category,
  Transaction,
  BackupData
} from '../../db/types';

import { money } from '../../shared/format';

import {
  encryptBackup,
  decryptBackup
} from '../../shared/crypto';

interface Props {
  rows: Transaction[];
  categories: Category[];
}

function downloadFile(
  content: Blob,
  filename: string
) {
  const url = URL.createObjectURL(content);

  const anchor = document.createElement('a');

  anchor.href = url;
  anchor.download = filename;

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(url);
}

function isBackupData(value: unknown): value is BackupData {
  if (!value || typeof value !== 'object') return false;

  const data = value as Record<string, unknown>;

  return (
    data.version === 1 &&
    Array.isArray(data.categories) &&
    Array.isArray(data.transactions) &&
    Array.isArray(data.recurringTemplates)
  );
}

export default function Reports({
  rows,
  categories
}: Props) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const [type, setType] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [category, setCategory] = useState('ALL');

  const [password, setPassword] = useState('');

  const filtered = useMemo(() => {
    return rows.filter(transaction => {
      const date = transaction.date.slice(0, 10);

      return (
        (!from || date >= from) &&
        (!to || date <= to) &&
        (type === 'ALL' || transaction.type === type) &&
        (status === 'ALL' || transaction.status === status) &&
        (
          category === 'ALL' ||
          transaction.categoryId === Number(category)
        )
      );
    });
  }, [rows, from, to, type, status, category]);

  const income = filtered
    .filter(item => item.type === 'INCOME' && item.status === 'PAID')
    .reduce((sum, item) => sum + item.amount, 0);

  const expenses = filtered
    .filter(item => item.type === 'EXPENSE' && item.status === 'PAID')
    .reduce((sum, item) => sum + item.amount, 0);

  function getRecords() {
    return filtered.map(transaction => ({
      Fecha: transaction.date.slice(0, 10),
      Tipo: transaction.type === 'INCOME' ? 'Ingreso' : 'Gasto',
      Categoria:
        categories.find(
          item => item.id === transaction.categoryId
        )?.name ?? '',
      Descripcion: transaction.description,
      Estado: transaction.status === 'PAID' ? 'Pagado' : 'Pendiente',
      Importe: transaction.amount
    }));
  }

  function exportExcel() {
    const workbook = XLSX.utils.book_new();

    const summary = [
      { Concepto: 'Ingresos pagados', Importe: income },
      { Concepto: 'Gastos pagados', Importe: expenses },
      { Concepto: 'Saldo neto', Importe: income - expenses }
    ];

    const sheet = XLSX.utils.json_to_sheet([
      ...summary,
      {},
      ...getRecords()
    ]);

    XLSX.utils.book_append_sheet(
      workbook,
      sheet,
      'Reporte financiero'
    );

    XLSX.writeFile(workbook, 'finanzas-reporte.xlsx');
  }

  function exportPDF() {
    const document = new jsPDF();

    document.setFontSize(18);
    document.text('Reporte financiero', 14, 18);

    document.setFontSize(10);

    document.text(
      `Ingresos pagados: ${money(income)}`,
      14,
      28
    );

    document.text(
      `Gastos pagados: ${money(expenses)}`,
      14,
      35
    );

    document.text(
      `Saldo neto: ${money(income - expenses)}`,
      14,
      42
    );

    autoTable(document, {
      startY: 50,

      head: [[
        'Fecha',
        'Tipo',
        'Categoría',
        'Descripción',
        'Estado',
        'Importe'
      ]],

      body: filtered.map(transaction => [
        transaction.date.slice(0, 10),

        transaction.type === 'INCOME' ? 'Ingreso' : 'Gasto',

        categories.find(
          item => item.id === transaction.categoryId
        )?.name ?? '',

        transaction.description,

        transaction.status === 'PAID' ? 'Pagado' : 'Pendiente',

        money(transaction.amount)
      ]),

      styles: {
        fontSize: 8
      },

      headStyles: {
        fillColor: [15, 118, 110]
      }
    });

    document.save('finanzas-reporte.pdf');
  }

  async function exportBackup(encrypted: boolean) {
    if (encrypted && !password) {
      alert('Ingresa una contraseña para cifrar el backup.');
      return;
    }

    try {
      const data: BackupData = {
        version: 1,
        exportedAt: new Date().toISOString(),
        categories: await db.categories.toArray(),
        transactions: await db.transactions.toArray(),
        recurringTemplates: await db.recurringTemplates.toArray()
      };

      // Both backup formats are serialized as JSON strings.
      const content = encrypted
        ? JSON.stringify(await encryptBackup(data, password), null, 2)
        : JSON.stringify(data, null, 2);

      downloadFile(
        new Blob([content], {
          type: 'application/json;charset=utf-8'
        }),
        encrypted
          ? 'finanzas-backup-encrypted.json'
          : 'finanzas-backup.json'
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : 'No se pudo exportar el backup.'
      );
    }
  }

  async function importBackup(file?: File) {
    if (!file) return;

    try {
      const raw = await file.text();

      // Parse the JSON file first.
      const parsedJson: unknown = JSON.parse(raw);

      let parsed: unknown;

      // Detect encrypted backup envelopes.
      if (
        parsedJson &&
        typeof parsedJson === 'object' &&
        'algorithm' in parsedJson &&
        'salt' in parsedJson &&
        'iv' in parsedJson &&
        'data' in parsedJson
      ) {
        if (!password) {
          throw new Error(
            'Ingresa la contraseña para restaurar el backup cifrado.'
          );
        }

        parsed = await decryptBackup(
          parsedJson as Parameters<typeof decryptBackup>[0],
          password
        );
      } else {
        // Plain JSON backup.
        parsed = parsedJson;
      }

      if (!isBackupData(parsed)) {
        throw new Error('Formato de backup inválido.');
      }

      if (
        !confirm(
          'La importación reemplazará los datos locales actuales. ¿Continuar?'
        )
      ) {
        return;
      }

      await db.transaction(
        'rw',
        db.categories,
        db.transactions,
        db.recurringTemplates,
        async () => {
          await db.categories.clear();
          await db.transactions.clear();
          await db.recurringTemplates.clear();

          await db.categories.bulkPut(parsed.categories);
          await db.transactions.bulkPut(parsed.transactions);
          await db.recurringTemplates.bulkPut(parsed.recurringTemplates);
        }
      );

      alert('Backup restaurado correctamente.');
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : 'No se pudo restaurar el backup. Verifica la contraseña.'
      );
    }
  }

  return (
    <section className="panel space-y-4">
      <h2 className="section-title">
        Reportes y respaldos
      </h2>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="label">
          Fecha inicial

          <input
            className="field"
            type="date"
            value={from}
            onChange={event => setFrom(event.target.value)}
          />
        </label>

        <label className="label">
          Fecha final

          <input
            className="field"
            type="date"
            value={to}
            onChange={event => setTo(event.target.value)}
          />
        </label>

        <label className="label">
          Tipo

          <select
            className="field"
            value={type}
            onChange={event => setType(event.target.value)}
          >
            <option value="ALL">Todos</option>
            <option value="INCOME">Ingresos</option>
            <option value="EXPENSE">Gastos</option>
          </select>
        </label>

        <label className="label">
          Categoría

          <select
            className="field"
            value={category}
            onChange={event => setCategory(event.target.value)}
          >
            <option value="ALL">Todas</option>

            {categories.map(item => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>

        <label className="label">
          Estado

          <select
            className="field"
            value={status}
            onChange={event => setStatus(event.target.value)}
          >
            <option value="ALL">Todos</option>
            <option value="PAID">Pagados</option>
            <option value="PENDING">Pendientes</option>
          </select>
        </label>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
        <p className="text-sm">
          Registros encontrados: <strong>{filtered.length}</strong>
        </p>

        <p className="text-sm">
          Ingresos pagados: <strong>{money(income)}</strong>
        </p>

        <p className="text-sm">
          Gastos pagados: <strong>{money(expenses)}</strong>
        </p>

        <p className="mt-2 font-bold">
          Saldo neto: {money(income - expenses)}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button className="btn-primary" onClick={exportExcel}>
          Exportar Excel
        </button>

        <button className="btn-secondary" onClick={exportPDF}>
          Exportar PDF
        </button>

        <button
          className="btn-secondary"
          onClick={() => exportBackup(false)}
        >
          Backup JSON
        </button>

        <button
          className="btn-secondary"
          disabled={!password}
          onClick={() => exportBackup(true)}
        >
          Backup cifrado
        </button>
      </div>

      <div className="border-t pt-4">
        <label className="label">
          Contraseña de backup

          <input
            className="field"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={event => setPassword(event.target.value)}
            placeholder="Contraseña para cifrar o restaurar"
          />
        </label>

        <label className="label mt-3">
          Importar backup

          <input
            className="field"
            type="file"
            accept=".json,application/json"
            onChange={event => {
              void importBackup(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
        </label>
      </div>
    </section>
  );
}
