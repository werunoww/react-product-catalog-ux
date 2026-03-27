function PriceFilter({ maxPrice, setMaxPrice }) {
  const options = [
    { label: "Все",          value: Infinity },
    { label: "До 50 000 ₽",  value: 50000 },
    { label: "До 80 000 ₽",  value: 80000 },
    { label: "До 100 000 ₽", value: 100000 },
  ];

  return (
    <div className="price-filter">
      {options.map((opt) => (
        <button
          key={opt.label}
          className={maxPrice === opt.value ? "active" : ""}
          onClick={() => setMaxPrice(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export default PriceFilter;