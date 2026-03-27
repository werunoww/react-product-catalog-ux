function ProductModal({ product, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <img src={product.image} alt={product.name} />
        <h2>{product.name}</h2>
        <p className="modal-price">{product.price.toLocaleString("ru-RU")} ₽</p>
        <button className="modal-back" onClick={onClose}>
          ← Вернуться в каталог
        </button>
      </div>
    </div>
  );
}

export default ProductModal;