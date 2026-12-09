import { useMemo, useState } from 'react';

import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import {
  categoryRepository,
  transactionRepository,
  recurringTemplateRepository
} from '../../db/repositories';

import type {
  Category,
  Transaction,
  BackupData
} from '../../db/types';

import { money } from '../../shared/format';
import { encryptBackup, decryptBackup } from '../../shared/crypto';
import { Card } from '../../shared/components/Card';
import { Button } from '../../shared/components/Button';
import { Input } from '../../shared/components/Input';
import { Select } from '../../shared/components/Select';
import { Label } from '../../shared/components/Label';

interface ReportsProps {
  rows: Transaction[];
  categories: Category[];
}

function downloadFile(content: Blob, filename: string): void {
  const url = URL.createObjectURL(content);
  const anchor = document.createElement('a');

  anchor.href = url;
  anchor.download = filename;

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(url);
}

/**
 * Type guard verifying that an unknown parsed JSON payload conforms to BackupData v1.
 */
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

/**
 * Financial reporting, spreadsheet/PDF export, and encrypted backup management view.
 */
export default function Reports({ rows, categories }: ReportsProps) {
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
        (category === 'ALL' || transaction.categoryId === Number(category))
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
        categories.find(item => item.id === transaction.categoryId)?.name ?? '',
      Descripcion: transaction.description,
      Estado: transaction.status === 'PAID' ? 'Pagado' : 'Pendiente',
      Importe: transaction.amount
    }));
  }

  function exportExcel(): void {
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

    XLSX.utils.book_append_sheet(workbook, sheet, 'Reporte financiero');
    XLSX.writeFile(workbook, 'finanzas-reporte.xlsx');
  }

  function exportPDF(): void {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text('Reporte financiero', 14, 18);

    doc.setFontSize(10);
    doc.text(`Ingresos pagados: ${money(income)}`, 14, 28);
    doc.text(`Gastos pagados: ${money(expenses)}`, 14, 35);
    doc.text(`Saldo neto: ${money(income - expenses)}`, 14, 42);

    autoTable(doc, {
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
        categories.find(item => item.id === transaction.categoryId)?.name ?? '',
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

    doc.save('finanzas-reporte.pdf');
  }

  async function exportBackup(encrypted: boolean): Promise<void> {
    if (encrypted && !password) {
      alert('Ingresa una contraseña para cifrar el backup.');
      return;
    }

    try {
      const [storedCategories, storedTransactions, storedTemplates] =
        await Promise.all([
          categoryRepository.getAll(),
          transactionRepository.getAll(),
          recurringTemplateRepository.getAll()
        ]);

      const data: BackupData = {
        version: 1,
        exportedAt: new Date().toISOString(),
        categories: storedCategories,
        transactions: storedTransactions,
        recurringTemplates: storedTemplates
      };

      // Both backup formats are serialized as JSON strings.
      const content = encrypted
        ? JSON.stringify(await encryptBackup(data, password), null, 2)
        : JSON.stringify(data, null, 2);

      downloadFile(
        new Blob([content], {
          type: 'application/json;charset=utf-8'
        }),
        encrypted ? 'finanzas-backup-encrypted.json' : 'finanzas-backup.json'
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : 'No se pudo exportar el backup.'
      );
    }
  }

  async function importBackup(file?: File): Promise<void> {
    if (!file) return;

    try {
      const raw = await file.text();

      const parsedJson: unknown = JSON.parse(raw);

      let parsed: unknown;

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

      await Promise.all([
        categoryRepository.replaceAll(parsed.categories),
        transactionRepository.replaceAll(parsed.transactions),
        recurringTemplateRepository.replaceAll(parsed.recurringTemplates)
      ]);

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
    <Card className="space-y-4">
      <h2 className="section-title">Reportes y respaldos</h2>

      <fieldset className="grid gap-3 border-0 p-0 sm:grid-cols-2 lg:grid-cols-3">
        <Label>
          Fecha inicial
          <Input
            type="date"
            value={from}
            onChange={event => setFrom(event.target.value)}
          />
        </Label>

        <Label>
          Fecha final
          <Input
            type="date"
            value={to}
            onChange={event => setTo(event.target.value)}
          />
        </Label>

        <Label>
          Tipo
          <Select value={type} onChange={event => setType(event.target.value)}>
            <option value="ALL">Todos</option>
            <option value="INCOME">Ingresos</option>
            <option value="EXPENSE">Gastos</option>
          </Select>
        </Label>

        <Label>
          Categoría
          <Select
            value={category}
            onChange={event => setCategory(event.target.value)}
          >
            <option value="ALL">Todas</option>

            {categories.map(item => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </Select>
        </Label>

        <Label>
          Estado
          <Select
            value={status}
            onChange={event => setStatus(event.target.value)}
          >
            <option value="ALL">Todos</option>
            <option value="PAID">Pagados</option>
            <option value="PENDING">Pendientes</option>
          </Select>
        </Label>
      </fieldset>

      <Card variant="subtle" as="section">
        <p className="text-sm">
          Registros encontrados: <strong>{filtered.length}</strong>
        </p>

        <p className="text-sm">
          Ingresos pagados: <strong>{money(income)}</strong>
        </p>

        <p className="text-sm">
          Gastos pagados: <strong>{money(expenses)}</strong>
        </p>

        <p className="mt-2 font-bold">Saldo neto: {money(income - expenses)}</p>
      </Card>

      <section className="flex flex-wrap gap-2">
        <Button variant="primary" onClick={exportExcel}>
          Exportar Excel
        </Button>

        <Button variant="secondary" onClick={exportPDF}>
          Exportar PDF
        </Button>

        <Button variant="secondary" onClick={() => void exportBackup(false)}>
          Backup JSON
        </Button>

        <Button
          variant="secondary"
          disabled={!password}
          onClick={() => void exportBackup(true)}
        >
          Backup cifrado
        </Button>
      </section>

      <section className="border-t border-slate-200 pt-4 dark:border-slate-800">
        <Label>
          Contraseña de backup
          <Input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={event => setPassword(event.target.value)}
            placeholder="Contraseña para cifrar o restaurar"
          />
        </Label>

        <Label className="mt-3">
          Importar backup
          <Input
            type="file"
            accept=".json,application/json"
            onChange={event => {
              void importBackup(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
        </Label>
      </section>
    </Card>
  );
}