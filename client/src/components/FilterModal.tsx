import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { NO_FILTERS, type Filters } from "../filterProducts";
import { openDialog } from "../openDialog";
import { CloseIcon } from "./icons";

type FilterModalProps = {
  filters: Filters;
  onApply: (filters: Filters) => void;
  onClose: () => void;
};

function toDollars(cents: number | null) {
  return cents === null ? "" : String(cents / 100);
}

function toCents(dollars: string) {
  return dollars === "" ? null : Math.round(Number(dollars) * 100);
}

export function FilterModal({ filters, onApply, onClose }: FilterModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [minPrice, setMinPrice] = useState(toDollars(filters.minPriceCents));
  const [maxPrice, setMaxPrice] = useState(toDollars(filters.maxPriceCents));
  const [inStockOnly, setInStockOnly] = useState(filters.inStockOnly);
  const [error, setError] = useState("");

  useEffect(() => {
    openDialog(dialogRef.current);
  }, []);

  function close() {
    dialogRef.current?.close();
  }

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const minPriceCents = toCents(minPrice);
    const maxPriceCents = toCents(maxPrice);

    if (
      minPriceCents !== null &&
      maxPriceCents !== null &&
      minPriceCents > maxPriceCents
    ) {
      setError("The minimum price cannot be higher than the maximum price.");
      return;
    }

    onApply({ minPriceCents, maxPriceCents, inStockOnly });
    close();
  }

  function handleReset() {
    onApply(NO_FILTERS);
    close();
  }

  return (
    <dialog
      ref={dialogRef}
      className="filter-modal"
      aria-labelledby="filter-title"
      closedby="any"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} onChange={() => setError("")}>
        <div className="filter-modal-header">
          <h2 id="filter-title">Filter products</h2>
          <button
            type="button"
            className="icon-button"
            aria-label="Close filters"
            onClick={close}
          >
            <CloseIcon />
          </button>
        </div>

        <label className="field">
          Minimum price ($)
          <input
            type="number"
            min="0"
            step="0.01"
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
          />
        </label>
        <label className="field">
          Maximum price ($)
          <input
            type="number"
            min="0"
            step="0.01"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
          />
        </label>
        <label className="checkbox-field">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(event) => setInStockOnly(event.target.checked)}
          />
          In stock only
        </label>

        {error && (
          <p className="filter-error" role="alert">
            {error}
          </p>
        )}

        <div className="modal-actions">
          <button
            type="button"
            className="button button-secondary"
            onClick={handleReset}
          >
            Reset
          </button>
          <button type="submit" className="button button-primary">
            Apply
          </button>
        </div>
      </form>
    </dialog>
  );
}
