"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";

type TableData = { id?: number | string; name?: string; description?: string; data?: unknown; last_modified?: string };
type PreparedTable = TableData & { rows: string[][] };

function rowsOf(data: unknown): string[][] {
  if (!Array.isArray(data)) return [];
  return data.map((row) => {
    if (Array.isArray(row)) return row.map((cell) => String(cell ?? ""));
    if (row && typeof row === "object") return Object.values(row as Record<string, unknown>).map((cell) => String(cell ?? ""));
    return [String(row ?? "")];
  });
}

function normalize(value: string) {
  return value.toLocaleLowerCase("id").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}

function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => setVisible(window.scrollY > 450);
    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    return () => window.removeEventListener("scroll", updateVisibility);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      className="price-back-to-top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Kembali ke atas"
      title="Kembali ke atas"
    >
      <span aria-hidden="true">↑</span>
      <span>Kembali ke atas</span>
    </button>
  );
}

export default function PriceTables({ tables, error }: { tables: TableData[]; error: string }) {
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [selected, setSelected] = useState("all");
  const firstResultRef = useRef<HTMLElement | null>(null);

  const normalized = useMemo<PreparedTable[]>(
    () => tables.map((table) => ({ ...table, rows: rowsOf(table.data) })),
    [tables]
  );
  const categories = normalized.map((table) => ({
    id: String(table.id ?? table.name ?? ""),
    name: table.name || `Tabel ${table.id}`,
  }));

  const results = useMemo(() => {
    const needle = normalize(submittedQuery);
    return normalized
      .filter((table) => selected === "all" || String(table.id ?? table.name ?? "") === selected)
      .map((table) => {
        if (!needle) return { ...table, visibleRows: table.rows, matched: false };
        const tableMatches = normalize((table.name ?? "") + " " + (table.description ?? "")).split(/\\s+/).filter(Boolean).every((term) => normalize((table.name ?? "") + " " + (table.description ?? "")).includes(term));
        const matchingRows = table.rows.filter((row) => normalize(row.join(" ")).split(/\\s+/).filter(Boolean).every((term) => normalize(row.join(" ")).includes(term)));
        return {
          ...table,
          // If the table title matches, show its full price list; otherwise show only matching rows.
          visibleRows: tableMatches ? table.rows : matchingRows,
          matched: tableMatches || matchingRows.length > 0,
        };
      })
      .filter((table) => !needle || table.matched);
  }, [normalized, selected, submittedQuery]);

  const matchCount = useMemo(() => {
    if (!submittedQuery.trim()) return 0;
    const needle = normalize(submittedQuery);
    return results.reduce((count, table) => {
      const titleText = normalize(`${table.name ?? ""} ${table.description ?? ""}`);\n      const titleMatches = needle.split(" ").filter(Boolean).every((term) => titleText.includes(term));
      return count + (titleMatches ? table.rows.length : table.visibleRows.length);
    }, 0);
  }, [results, submittedQuery]);

  useEffect(() => {
    if (!submittedQuery) return;
    const timer = window.setTimeout(() => {
      firstResultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [submittedQuery, selected]);

  function runSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmittedQuery(query.trim());
  }

  function clearSearch() {
    setQuery("");
    setSubmittedQuery("");
  }

  function renderCell(cell: string) {
    const needle = normalize(submittedQuery);
    if (!needle) return cell;
    const index = normalize(cell).indexOf(needle);
    if (index < 0) return cell;
    // Preserve the original cell text while emphasizing the matching phrase.
    return <>{cell.slice(0, index)}<mark className="price-search-highlight">{cell.slice(index, index + submittedQuery.trim().length)}</mark>{cell.slice(index + submittedQuery.trim().length)}</>;
  }

  return <section>
    <form className="price-toolbar" onSubmit={runSearch} role="search">
      <div className="price-search-field">
        <input
          className="price-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cari nama produk, jenis besi, atau harga..."
          aria-label="Cari produk atau harga di halaman ini"
        />
        {query && <button className="price-clear" type="button" onClick={clearSearch} aria-label="Hapus pencarian">×</button>}
      </div>
      <button className="price-search-button" type="submit">Cari</button>
      <select className="price-select" value={selected} onChange={(event) => setSelected(event.target.value)} aria-label="Filter kategori">
        <option value="all">Semua tabel ({tables.length})</option>
        {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
      </select>
    </form>

    {submittedQuery && (
      <div className="price-search-summary" role="status" aria-live="polite">
        {matchCount > 0
          ? <><strong>{matchCount} baris harga ditemukan</strong> untuk “{submittedQuery}”. Menampilkan hasil di halaman ini.</>
          : <>Tidak ditemukan hasil untuk “{submittedQuery}”. Coba kata kunci lain atau pilih Semua tabel.</>}
        <button type="button" onClick={clearSearch}>Tampilkan semua harga</button>
      </div>
    )}

    {error && <div className="notice" style={{ marginBottom: 20 }}>{error} Jika endpoint mengembalikan objek dengan struktur berbeda, parser akan kita sesuaikan setelah mengecek respons aslinya.</div>}

    {!tables.length ? (
      <div className="service-card"><h3>Data harga belum tampil</h3><p>UI sudah siap, tetapi respons API belum berhasil dipetakan. Periksa environment variable dan struktur JSON di WordPress API.</p></div>
    ) : results.length ? (
      <div className="price-results">
        {results.map((table, index) => (
          <article
            key={String(table.id ?? index)}
            ref={index === 0 ? firstResultRef : undefined}
            className="price-result-table"
          >
            <h2>{table.name || `Tabel ${table.id}`}</h2>
            {table.description && <p className="lead">{table.description}</p>}
            <div className="price-table-wrap">
              <table className="price-table">
                <tbody>
                  {table.visibleRows.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((cell, cellIndex) => <td key={cellIndex}>{renderCell(cell)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {table.last_modified && <p className="price-last-modified">Terakhir diperbarui: {table.last_modified}</p>}
          </article>
        ))}
      </div>
    ) : (
      <div className="service-card price-no-results">Tidak ada tabel yang cocok dengan pencarian atau kategori ini.</div>
    )}
    <BackToTop />
  </section>;
}
