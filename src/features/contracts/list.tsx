import Link from 'next/link';
import { ChevronRight, Files } from 'lucide-react';
import type { records } from '@/server/repositories/contracts';
import { dateLabel, money, statusNames } from './model';
type Rows = Awaited<ReturnType<typeof records>>;
export function ContractList({ rows, root }: { rows: Rows; root: string }) {
  if (!rows.length)
    return (
      <div className="empty">
        <Files size={28} />
        Belum ada kontrak yang dapat ditampilkan.
      </div>
    );
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {[
              'Kontrak',
              'Petani mitra',
              'Estimasi panen',
              'Modal virtual',
              'Status',
              '',
            ].map((col) => (
              <th key={col}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link className="text-link" href={root + '/' + row.id}>
                  {row.crop}
                </Link>
                <small>{row.number}</small>
              </td>
              <td>
                {row.farmer}
                <small>{row.farm}</small>
              </td>
              <td>{dateLabel(row.harvest)}</td>
              <td>{money(row.budget)}</td>
              <td>
                <span className={'tag ' + row.status}>
                  {statusNames[row.status]}
                </span>
              </td>
              <td>
                <Link
                  aria-label={'Buka ' + row.number}
                  href={root + '/' + row.id}
                >
                  <ChevronRight size={17} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
