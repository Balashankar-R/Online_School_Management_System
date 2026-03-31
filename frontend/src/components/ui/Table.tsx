import React from 'react';

type TableProps = {
  headers: string[];
  children: React.ReactNode;
  className?: string;
};

export function Table({ headers, children, className = '' }: TableProps) {
  return (
    <div className={`overflow-x-auto rounded-lg border border-border bg-white ${className}`}>
      <table className="min-w-full divide-y divide-border">
        <thead className="bg-background-light">
          <tr>
            {headers.map((header, i) => (
               <th
                 key={i}
                 scope="col"
                 className="px-6 py-4 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider whitespace-nowrap"
               >
                 {header}
               </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border bg-white relative">
          {children}
        </tbody>
      </table>
    </div>
  );
}

interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  children: React.ReactNode;
}

export const TableRow = ({ children, className = "", ...props }: TableRowProps) => {
  return <tr className={`border-b border-border/50 hover:bg-surface-ground/50 transition-colors ${className}`} {...props}>{children}</tr>;
};

interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  children: React.ReactNode;
}

export const TableCell = ({ children, className = "", ...props }: TableCellProps) => {
  return <td className={`py-4 px-4 text-sm text-text-primary ${className}`} {...props}>{children}</td>;
};
