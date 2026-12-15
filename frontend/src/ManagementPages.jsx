import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { parseApiResponse } from "./api.js";

const modules = {
  Productos: {
    endpoint: "products",
    description: "Administra el catálogo, existencias y precios de venta.",
    fields: [
      { name: "name", label: "Nombre", required: true },
      { name: "sku", label: "SKU", required: false },
      { name: "description", label: "Descripción", type: "textarea", required: false },
      { name: "unit", label: "Unidad", defaultValue: "pieza", required: true },
      { name: "stock", label: "Existencias", type: "number", min: 0, step: "0.001", defaultValue: "0", required: true },
      { name: "cost_price", label: "Costo unitario", type: "number", min: 0, step: "0.01", defaultValue: "0", required: true },
      { name: "sale_price", label: "Precio de venta", type: "number", min: 0, step: "0.01", defaultValue: "0", required: true },
      { name: "active", label: "Estado", type: "select", defaultValue: "1", options: [["1", "Activo"], ["0", "Inactivo"]], required: true },
    ],
    columns: [
      ["name", "Producto"], ["sku", "SKU"], ["stock", "Existencias"], ["unit", "Unidad"],
      ["cost_price", "Costo"], ["sale_price", "Precio"], ["active", "Estado"],
    ],
  },
  "Materias primas": {
    endpoint: "raw-materials",
    description: "Controla existencias, niveles mínimos y proveedores de insumos.",
    references: [{ name: "supplier_id", endpoint: "suppliers" }],
    fields: [
      { name: "name", label: "Nombre", required: true },
      { name: "sku", label: "SKU", required: false },
      { name: "supplier_id", label: "Proveedor", type: "reference", reference: "suppliers", required: false },
      { name: "unit", label: "Unidad", defaultValue: "pieza", required: true },
      { name: "stock", label: "Existencias", type: "number", min: 0, step: "0.001", defaultValue: "0", required: true },
      { name: "minimum_stock", label: "Stock mínimo", type: "number", min: 0, step: "0.001", defaultValue: "0", required: true },
      { name: "unit_cost", label: "Costo por unidad", type: "number", min: 0, step: "0.01", defaultValue: "0", required: true },
    ],
    columns: [
      ["name", "Materia prima"], ["sku", "SKU"], ["supplier.name", "Proveedor"],
      ["stock", "Existencias"], ["minimum_stock", "Mínimo"], ["unit", "Unidad"], ["unit_cost", "Costo"],
    ],
  },
  Proveedores: {
    endpoint: "suppliers",
    description: "Guarda los datos de contacto de tus proveedores.",
    fields: [
      { name: "name", label: "Empresa", required: true },
      { name: "contact_name", label: "Persona de contacto", required: false },
      { name: "email", label: "Correo electrónico", type: "email", required: false },
      { name: "phone", label: "Teléfono", required: false },
      { name: "address", label: "Dirección", type: "textarea", required: false },
    ],
    columns: [["name", "Empresa"], ["contact_name", "Contacto"], ["email", "Correo"], ["phone", "Teléfono"]],
  },
  Empleados: {
    endpoint: "employees",
    description: "Administra el directorio, puestos y estado del personal.",
    fields: [
      { name: "name", label: "Nombre completo", required: true },
      { name: "position", label: "Puesto", required: true },
      { name: "email", label: "Correo electrónico", type: "email", required: false },
      { name: "phone", label: "Teléfono", required: false },
      { name: "salary", label: "Salario", type: "number", min: 0, step: "0.01", defaultValue: "0", required: true },
      { name: "hire_date", label: "Fecha de ingreso", type: "date", required: false },
      { name: "status", label: "Estado", type: "select", defaultValue: "activo", options: [["activo", "Activo"], ["inactivo", "Inactivo"]], required: true },
    ],
    columns: [["name", "Empleado"], ["position", "Puesto"], ["email", "Correo"], ["phone", "Teléfono"], ["salary", "Salario"], ["status", "Estado"]],
  },
  Producción: {
    endpoint: "productions",
    description: "Registra órdenes de producción y da seguimiento a su estado.",
    references: [{ name: "product_id", endpoint: "products" }],
    fields: [
      { name: "product_id", label: "Producto", type: "reference", reference: "products", required: true },
      { name: "quantity", label: "Cantidad", type: "number", min: 0.001, step: "0.001", required: true },
      { name: "status", label: "Estado", type: "select", defaultValue: "planificada", options: [
        ["planificada", "Planificada"], ["en_proceso", "En proceso"], ["completada", "Completada"], ["cancelada", "Cancelada"],
      ], required: true },
      { name: "scheduled_for", label: "Fecha programada", type: "date", required: false },
      { name: "notes", label: "Notas", type: "textarea", required: false },
    ],
    columns: [["product.name", "Producto"], ["quantity", "Cantidad"], ["status", "Estado"], ["scheduled_for", "Fecha programada"]],
  },
  Recetas: {
    endpoint: "recipes",
    description: "Define cuánta materia prima consume una unidad de cada producto.",
    references: [
      { name: "product_id", endpoint: "products" },
      { name: "raw_material_id", endpoint: "raw-materials" },
    ],
    fields: [
      { name: "product_id", label: "Producto", type: "reference", reference: "products", required: true },
      { name: "raw_material_id", label: "Materia prima", type: "reference", reference: "raw-materials", required: true },
      { name: "quantity", label: "Cantidad por unidad producida", type: "number", min: 0.001, step: "0.001", required: true },
    ],
    columns: [["product.name", "Producto"], ["rawMaterial.name", "Materia prima"], ["quantity", "Consumo por unidad"]],
  },
};

async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("factorycost_token") || sessionStorage.getItem("factorycost_token");
  const response = await fetch(`/api/${endpoint}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (response.status === 204) return null;

  const data = await parseApiResponse(response);
  if (!response.ok) {
    throw new Error(data.message || `La solicitud falló (HTTP ${response.status}).`);
  }
  return data;
}

function emptyForm(fields) {
  return Object.fromEntries(fields.map(({ name, defaultValue = "" }) => [name, defaultValue]));
}

function fieldValue(record, key) {
  return key.split(".").reduce((value, part) => value?.[part], record);
}

function displayValue(value, key) {
  if (value === null || value === undefined || value === "") return "—";
  if (key === "active") return value ? "Activo" : "Inactivo";
  if (key === "status") {
    return {
      activo: "Activo",
      inactivo: "Inactivo",
      planificada: "Planificada",
      en_proceso: "En proceso",
      completada: "Completada",
      cancelada: "Cancelada",
    }[value] || value;
  }
  return value;
}

function formatMoney(value, currency = "MXN") {
  return new Intl.NumberFormat("es-MX", { style: "currency", currency }).format(Number(value) || 0);
}

function FormField({ field, value, onChange, references }) {
  const commonProps = {
    id: `field-${field.name}`,
    name: field.name,
    value: value ?? "",
    required: field.required,
    onChange,
  };

  return (
    <label key={field.name}>
      {field.label}
      {field.type === "textarea" ? (
        <textarea {...commonProps} rows="3" />
      ) : field.type === "select" || field.type === "reference" ? (
        <select {...commonProps}>
          <option value="">{field.required ? "Selecciona..." : "Sin asignar"}</option>
          {(field.options || references[field.reference] || []).map((option) => {
            const [optionValue, label] = Array.isArray(option)
              ? option
              : [String(option.id), `${option.name}${option.active === false ? " (Inactivo)" : ""}`];
            return <option key={optionValue} value={optionValue}>{label}</option>;
          })}
        </select>
      ) : (
        <input
          {...commonProps}
          type={field.type || "text"}
          min={field.min}
          step={field.step}
        />
      )}
    </label>
  );
}

function QuickProductForm({ onCreated, onCancel }) {
  const [form, setForm] = useState({ name: "", sku: "", unit: "pieza", cost_price: "0", sale_price: "0" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function createProduct() {
    setError("");
    setSaving(true);
    try {
      const product = await apiRequest("products", {
        method: "POST",
        body: JSON.stringify({ ...form, stock: 0, active: true }),
      });
      onCreated(product);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="quick-product-form">
      <strong>Nuevo producto</strong>
      {error && <div className="login-error" role="alert">{error}</div>}
      <div className="quick-product-fields">
        <label>Nombre<input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required /></label>
        <label>SKU (opcional)<input value={form.sku} onChange={(event) => setForm((current) => ({ ...current, sku: event.target.value }))} /></label>
        <label>Unidad<input value={form.unit} onChange={(event) => setForm((current) => ({ ...current, unit: event.target.value }))} required /></label>
        <label>Costo unitario<input type="number" min="0" step="0.01" value={form.cost_price} onChange={(event) => setForm((current) => ({ ...current, cost_price: event.target.value }))} required /></label>
        <label>Precio de venta<input type="number" min="0" step="0.01" value={form.sale_price} onChange={(event) => setForm((current) => ({ ...current, sale_price: event.target.value }))} required /></label>
      </div>
      <div className="quick-product-actions">
        <button className="secondary-button" type="button" onClick={onCancel}>Cancelar</button>
        <button className="primary-button" type="button" onClick={createProduct} disabled={saving || !form.name.trim() || !form.unit.trim()}>
          {saving ? "Guardando..." : "Crear y asignar"}
        </button>
      </div>
    </div>
  );
}

export function ManagementPage({ name }) {
  const config = modules[name];
  const [records, setRecords] = useState([]);
  const [references, setReferences] = useState({});
  const [form, setForm] = useState(() => emptyForm(config.fields));
  const [editing, setEditing] = useState(null);
  const [showQuickProductForm, setShowQuickProductForm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    const [items, ...referenceLists] = await Promise.all([
      apiRequest(config.endpoint),
      ...(config.references || []).map(({ endpoint }) => apiRequest(endpoint)),
    ]);
    setRecords(items);
    setReferences(Object.fromEntries(
      (config.references || []).map(({ endpoint }, index) => {
        const values = referenceLists[index];
        return [
          endpoint,
          name === "Producción" && endpoint === "products"
            ? values.filter((product) => product.active)
            : values,
        ];
      })
    ));
  }, [config.endpoint, config.references]);

  useEffect(() => {
    let active = true;
    Promise.resolve()
      .then(loadData)
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [loadData]);

  function resetForm() {
    setEditing(null);
    setForm(emptyForm(config.fields));
  }

  function startEditing(record) {
    setEditing(record.id);
    setForm(Object.fromEntries(config.fields.map(({ name, defaultValue = "" }) => {
      let value = record[name] ?? defaultValue;
      if (name === "active") value = value ? "1" : "0";
      if (value === null) value = "";
      return [name, String(value)];
    })));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    const payload = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [key, value === "" ? null : value])
    );

    try {
      await apiRequest(editing ? `${config.endpoint}/${editing}` : config.endpoint, {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      await loadData();
      resetForm();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteRecord(record) {
    if (!window.confirm(`¿Eliminar "${record.name || record.product?.name || `#${record.id}`}"?`)) return;
    setError("");
    try {
      await apiRequest(`${config.endpoint}/${record.id}`, { method: "DELETE" });
      await loadData();
      if (editing === record.id) resetForm();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <>
      <div className="module-toolbar">
        <p>{config.description}</p>
        <span>{records.length} registros</span>
      </div>
      <div className="management-layout">
        <section className="panel management-form-panel">
          <div className="panel-header">
            <div>
              <h3>{editing ? "Editar registro" : `Agregar ${name.toLowerCase()}`}</h3>
              <p>{editing ? "Actualiza la información y guarda los cambios." : "Completa los datos para registrar uno nuevo."}</p>
            </div>
            {editing && <button className="secondary-button" type="button" onClick={resetForm}>Cancelar</button>}
          </div>
          {error && <div className="login-error" role="alert">{error}</div>}
          <form className="user-form" onSubmit={handleSubmit}>
            {config.fields.map((field) => {
              const handleChange = (event) => setForm((current) => ({ ...current, [field.name]: event.target.value }));
              if (name === "Producción" && field.name === "product_id") {
                const currentProduct = editing
                  ? records.find((record) => record.id === editing)?.product
                  : null;
                const fieldReferences = currentProduct && !currentProduct.active
                  ? { ...references, products: [...(references.products || []), currentProduct] }
                  : references;
                return (
                  <div className="product-reference-field" key={field.name}>
                    <FormField field={field} value={form[field.name]} references={fieldReferences} onChange={handleChange} />
                    <button className="secondary-button" type="button" onClick={() => setShowQuickProductForm((visible) => !visible)}>
                      <Plus size={14} /> Agregar producto
                    </button>
                    {!references.products?.length && <p className="form-hint">No hay productos disponibles. Agrega uno para asignarlo a esta orden.</p>}
                    {showQuickProductForm && (
                      <QuickProductForm
                        onCancel={() => setShowQuickProductForm(false)}
                        onCreated={(product) => {
                          setReferences((current) => ({
                            ...current,
                            products: [...(current.products || []), product].sort((a, b) => a.name.localeCompare(b.name)),
                          }));
                          setForm((current) => ({ ...current, product_id: String(product.id) }));
                          setShowQuickProductForm(false);
                        }}
                      />
                    )}
                  </div>
                );
              }
              return (
                <FormField
                  key={field.name}
                  field={field}
                  value={form[field.name]}
                  references={references}
                  onChange={handleChange}
                />
              );
            })}
            <button className="primary-button" type="submit" disabled={saving || showQuickProductForm}>
              <Plus size={16} /> {saving ? "Guardando..." : editing ? "Guardar cambios" : "Agregar registro"}
            </button>
          </form>
        </section>

        <section className="panel management-list-panel">
          <div className="panel-header">
            <div>
              <h3>{name} registrados</h3>
              <p>Información guardada en la base de datos.</p>
            </div>
          </div>
          {loading ? (
            <p className="table-message">Cargando...</p>
          ) : error && records.length === 0 ? (
            <p className="table-message">{error}</p>
          ) : records.length === 0 ? (
            <p className="table-message">Aún no hay registros. Agrega el primero desde el formulario.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    {config.columns.map(([, label]) => <th key={label}>{label.toUpperCase()}</th>)}
                    <th>ACCIONES</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((record) => (
                    <tr key={record.id}>
                      {config.columns.map(([key]) => (
                        <td key={key}>{displayValue(fieldValue(record, key), key)}</td>
                      ))}
                      <td>
                        <div className="row-actions">
                          <button type="button" className="icon-button" aria-label="Editar" onClick={() => startEditing(record)}>
                            <Pencil size={15} />
                          </button>
                          <button type="button" className="icon-button danger" aria-label="Eliminar" onClick={() => deleteRecord(record)}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

export function PurchasesPage() {
  const [suppliers, setSuppliers] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [supplierId, setSupplierId] = useState("");
  const [items, setItems] = useState([{ raw_material_id: "", quantity: "", unit_cost: "" }]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    const [purchaseList, supplierList, materialList] = await Promise.all([
      apiRequest("purchases"),
      apiRequest("suppliers"),
      apiRequest("raw-materials"),
    ]);
    setPurchases(purchaseList);
    setSuppliers(supplierList);
    setMaterials(materialList);
  }, []);

  useEffect(() => {
    Promise.resolve().then(loadData).catch((requestError) => setError(requestError.message));
  }, [loadData]);

  function updateItem(index, field, value) {
    setItems((current) => current.map((item, itemIndex) => {
      if (itemIndex !== index) return item;
      if (field === "raw_material_id") {
        const material = materials.find((entry) => String(entry.id) === value);
        return { ...item, raw_material_id: value, unit_cost: material?.unit_cost || "" };
      }
      return { ...item, [field]: value };
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const purchase = await apiRequest("purchases", {
        method: "POST",
        body: JSON.stringify({
          supplier_id: supplierId,
          notes,
          items: items.map((item) => ({
            raw_material_id: item.raw_material_id,
            quantity: item.quantity,
            unit_cost: item.unit_cost,
          })),
        }),
      });
      setSuccess(`Compra ${purchase.reference} recibida. El inventario de materias primas ya fue actualizado.`);
      setSupplierId("");
      setItems([{ raw_material_id: "", quantity: "", unit_cost: "" }]);
      setNotes("");
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="module-toolbar">
        <p>Registra compras recibidas; las cantidades se agregan al inventario automáticamente.</p>
        <span>{purchases.length} compras</span>
      </div>
      {error && <div className="login-error" role="alert">{error}</div>}
      {success && <div className="login-success" role="status">{success}</div>}
      <section className="panel operation-form-panel">
        <div className="panel-header"><div><h3>Registrar compra recibida</h3><p>El costo total se calcula en el servidor.</p></div></div>
        <form className="operation-form" onSubmit={handleSubmit}>
          <label>
            Proveedor
            <select value={supplierId} onChange={(event) => setSupplierId(event.target.value)} required>
              <option value="">Selecciona un proveedor</option>
              {suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}
            </select>
          </label>
          <div className="line-items">
            {items.map((item, index) => (
              <div className="line-item" key={index}>
                <label>
                  Materia prima
                  <select value={item.raw_material_id} onChange={(event) => updateItem(index, "raw_material_id", event.target.value)} required>
                    <option value="">Selecciona un insumo</option>
                    {materials.map((material) => <option key={material.id} value={material.id}>{material.name} · stock {material.stock} {material.unit}</option>)}
                  </select>
                </label>
                <label>
                  Cantidad
                  <input type="number" min="0.001" step="0.001" value={item.quantity} onChange={(event) => updateItem(index, "quantity", event.target.value)} required />
                </label>
                <label>
                  Costo por unidad
                  <input type="number" min="0" step="0.01" value={item.unit_cost} onChange={(event) => updateItem(index, "unit_cost", event.target.value)} required />
                </label>
                <button className="secondary-button" type="button" onClick={() => setItems((current) => current.filter((_, itemIndex) => itemIndex !== index))} disabled={items.length === 1}>Quitar</button>
              </div>
            ))}
          </div>
          <button className="secondary-button add-line-button" type="button" onClick={() => setItems((current) => [...current, { raw_material_id: "", quantity: "", unit_cost: "" }])}>Agregar insumo</button>
          <label>Notas<textarea rows="2" value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
          <button className="primary-button" type="submit" disabled={saving || !suppliers.length || !materials.length}>
            {saving ? "Guardando..." : "Registrar compra"}
          </button>
          {(!suppliers.length || !materials.length) && <p className="form-hint">Primero registra al menos un proveedor y una materia prima.</p>}
        </form>
      </section>
      <section className="panel operation-history-panel">
        <div className="panel-header"><div><h3>Compras recibidas</h3><p>Los registros recibidos son inmutables para conservar el historial.</p></div></div>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>REFERENCIA</th><th>FECHA</th><th>PROVEEDOR</th><th>INSUMOS</th><th>TOTAL</th></tr></thead>
            <tbody>
              {purchases.map((purchase) => (
                <tr key={purchase.id}>
                  <td>{purchase.reference}</td>
                  <td>{new Date(purchase.received_at).toLocaleDateString("es-MX")}</td>
                  <td>{purchase.supplier?.name || "—"}</td>
                  <td>{purchase.items?.map((item) => `${item.raw_material?.name}: ${item.quantity}`).join(", ")}</td>
                  <td>{formatMoney(purchase.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!purchases.length && <p className="table-message">Aún no hay compras registradas.</p>}
        </div>
      </section>
    </>
  );
}

export function SalesPage() {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [items, setItems] = useState([{ product_id: "", quantity: "", unit_price: "" }]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const loadData = useCallback(async () => {
    const [saleList, productList] = await Promise.all([apiRequest("sales"), apiRequest("products")]);
    setSales(saleList);
    setProducts(productList);
  }, []);

  useEffect(() => {
    Promise.resolve().then(loadData).catch((requestError) => setError(requestError.message));
  }, [loadData]);

  function updateItem(index, field, value) {
    setItems((current) => current.map((item, itemIndex) => {
      if (itemIndex !== index) return item;
      if (field === "product_id") {
        const product = products.find((entry) => String(entry.id) === value);
        return { ...item, product_id: value, unit_price: product?.sale_price || "" };
      }
      return { ...item, [field]: value };
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const sale = await apiRequest("sales", {
        method: "POST",
        body: JSON.stringify({
          customer_name: customerName,
          notes,
          items: items.map((item) => ({
            product_id: item.product_id,
            quantity: item.quantity,
            unit_price: item.unit_price,
          })),
        }),
      });
      setSuccess(`Pedido ${sale.reference} creado. Confírmalo en la lista para descontar existencias.`);
      setCustomerName("");
      setItems([{ product_id: "", quantity: "", unit_price: "" }]);
      setNotes("");
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(order, status) {
    setError("");
    setSuccess("");
    setUpdatingId(order.id);
    try {
      await apiRequest(`sales/${order.id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      setSuccess(status === "completada" ? "Venta confirmada e inventario actualizado." : "Pedido cancelado.");
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUpdatingId(null);
    }
  }

  async function deletePending(order) {
    if (!window.confirm(`¿Eliminar el pedido ${order.reference}?`)) return;
    setError("");
    try {
      await apiRequest(`sales/${order.id}`, { method: "DELETE" });
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <>
      <div className="module-toolbar">
        <p>Los pedidos pendientes no afectan existencias hasta que confirmes la venta.</p>
        <span>{sales.length} pedidos</span>
      </div>
      {error && <div className="login-error" role="alert">{error}</div>}
      {success && <div className="login-success" role="status">{success}</div>}
      <section className="panel operation-form-panel">
        <div className="panel-header"><div><h3>Crear pedido de venta</h3><p>El precio sugerido se toma del catálogo y puedes ajustarlo.</p></div></div>
        <form className="operation-form" onSubmit={handleSubmit}>
          <label>Cliente<input value={customerName} onChange={(event) => setCustomerName(event.target.value)} required maxLength={255} /></label>
          <div className="line-items">
            {items.map((item, index) => (
              <div className="line-item" key={index}>
                <label>
                  Producto
                  <select value={item.product_id} onChange={(event) => updateItem(index, "product_id", event.target.value)} required>
                    <option value="">Selecciona un producto</option>
                    {products.filter((product) => product.active).map((product) => <option key={product.id} value={product.id}>{product.name} · stock {product.stock}</option>)}
                  </select>
                </label>
                <label>Cantidad<input type="number" min="0.001" step="0.001" value={item.quantity} onChange={(event) => updateItem(index, "quantity", event.target.value)} required /></label>
                <label>Precio unitario<input type="number" min="0" step="0.01" value={item.unit_price} onChange={(event) => updateItem(index, "unit_price", event.target.value)} required /></label>
                <button className="secondary-button" type="button" onClick={() => setItems((current) => current.filter((_, itemIndex) => itemIndex !== index))} disabled={items.length === 1}>Quitar</button>
              </div>
            ))}
          </div>
          <button className="secondary-button add-line-button" type="button" onClick={() => setItems((current) => [...current, { product_id: "", quantity: "", unit_price: "" }])}>Agregar producto</button>
          <label>Notas<textarea rows="2" value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
          <button className="primary-button" type="submit" disabled={saving || !products.some((product) => product.active)}>{saving ? "Guardando..." : "Crear pedido"}</button>
        </form>
      </section>
      <section className="panel operation-history-panel">
        <div className="panel-header"><div><h3>Pedidos y ventas</h3><p>Confirma una venta para validar y descontar el inventario.</p></div></div>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>REFERENCIA</th><th>CLIENTE</th><th>PRODUCTOS</th><th>ESTADO</th><th>TOTAL</th><th>ACCIONES</th></tr></thead>
            <tbody>
              {sales.map((order) => (
                <tr key={order.id}>
                  <td>{order.reference}</td>
                  <td>{order.customer_name}</td>
                  <td>{order.items?.map((item) => `${item.product?.name}: ${item.quantity}`).join(", ")}</td>
                  <td>{displayValue(order.status, "status")}</td>
                  <td>{formatMoney(order.total)}</td>
                  <td>
                    {order.status === "pendiente" ? (
                      <div className="row-actions">
                        <button className="secondary-button" type="button" disabled={updatingId === order.id} onClick={() => changeStatus(order, "completada")}>Confirmar</button>
                        <button className="secondary-button danger-text" type="button" disabled={updatingId === order.id} onClick={() => changeStatus(order, "cancelada")}>Cancelar</button>
                        <button className="icon-button danger" type="button" aria-label="Eliminar pedido" onClick={() => deletePending(order)}><Trash2 size={15} /></button>
                      </div>
                    ) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!sales.length && <p className="table-message">Aún no hay pedidos de venta.</p>}
        </div>
      </section>
    </>
  );
}

export function InventoryPage() {
  const [products, setProducts] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [movements, setMovements] = useState([]);
  const [form, setForm] = useState({ item_type: "raw_material", item_id: "", quantity_delta: "", reason: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    const [productList, materialList, movementList] = await Promise.all([
      apiRequest("products"),
      apiRequest("raw-materials"),
      apiRequest("inventory/movements"),
    ]);
    setProducts(productList);
    setMaterials(materialList);
    setMovements(movementList);
  }, []);

  useEffect(() => {
    Promise.resolve().then(loadData).catch((requestError) => setError(requestError.message));
  }, [loadData]);

  const items = form.item_type === "product" ? products : materials;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      await apiRequest("inventory/adjustments", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setSuccess("Ajuste registrado y existencias actualizadas.");
      setForm((current) => ({ ...current, item_id: "", quantity_delta: "", reason: "" }));
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="module-toolbar"><p>Consulta el historial y registra entradas o salidas manuales justificadas.</p><span>{movements.length} movimientos recientes</span></div>
      {error && <div className="login-error" role="alert">{error}</div>}
      {success && <div className="login-success" role="status">{success}</div>}
      <section className="panel operation-form-panel">
        <div className="panel-header"><div><h3>Ajuste manual de inventario</h3><p>Usa cantidades positivas para entradas y negativas para salidas.</p></div></div>
        <form className="operation-form adjustment-form" onSubmit={handleSubmit}>
          <label>
            Tipo de artículo
            <select value={form.item_type} onChange={(event) => setForm({ ...form, item_type: event.target.value, item_id: "" })}>
              <option value="raw_material">Materia prima</option>
              <option value="product">Producto</option>
            </select>
          </label>
          <label>
            Artículo
            <select value={form.item_id} onChange={(event) => setForm({ ...form, item_id: event.target.value })} required>
              <option value="">Selecciona...</option>
              {items.map((item) => <option key={item.id} value={item.id}>{item.name} · stock {item.stock} {item.unit}</option>)}
            </select>
          </label>
          <label>Cantidad (+/-)<input type="number" step="0.001" value={form.quantity_delta} onChange={(event) => setForm({ ...form, quantity_delta: event.target.value })} required /></label>
          <label>Motivo<input value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} maxLength={255} required /></label>
          <button className="primary-button" type="submit" disabled={saving}>{saving ? "Guardando..." : "Registrar ajuste"}</button>
        </form>
      </section>
      <section className="panel operation-history-panel">
        <div className="panel-header"><div><h3>Movimientos recientes</h3><p>Últimos 100 movimientos de inventario.</p></div></div>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>FECHA</th><th>ARTÍCULO</th><th>TIPO</th><th>CAMBIO</th><th>MOTIVO</th><th>USUARIO</th></tr></thead>
            <tbody>
              {movements.map((movement) => (
                <tr key={movement.id}>
                  <td>{new Date(movement.created_at).toLocaleString("es-MX")}</td>
                  <td>{movement.product?.name || movement.raw_material?.name || "—"}</td>
                  <td>{movement.type.replaceAll("_", " ")}</td>
                  <td>{Number(movement.quantity_delta) > 0 ? "+" : ""}{movement.quantity_delta}</td>
                  <td>{movement.reason}</td>
                  <td>{movement.user?.name || "Sistema"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!movements.length && <p className="table-message">Aún no hay movimientos de inventario.</p>}
        </div>
      </section>
    </>
  );
}

export function ReportsPage() {
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("reports/summary")
      .then(setReport)
      .catch((requestError) => setError(requestError.message));
  }, []);

  if (error) return <div className="login-error" role="alert">{error}</div>;
  if (!report) return <p className="table-message">Cargando reportes...</p>;

  const metrics = [
    ["Productos registrados", report.products],
    ["Existencias de productos", report.product_stock],
    ["Valor de inventario", new Intl.NumberFormat("es-MX", { style: "currency", currency: report.currency || "MXN" }).format(report.product_stock_value)],
    ["Materias primas", report.raw_materials],
    ["Materias primas en stock bajo", report.low_stock_materials],
    ["Empleados activos", report.employees],
    ["Órdenes de producción", report.production_orders],
  ];

  return (
    <div className="report-grid">
      {metrics.map(([label, value]) => (
        <article className="stat-card report-card" key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
        </article>
      ))}
      <section className="panel report-status-panel">
        <div className="panel-header">
          <div><h3>Órdenes por estado</h3><p>Resumen de producción registrado</p></div>
        </div>
        {report.production_by_status.length === 0 ? (
          <p className="table-message">Aún no hay órdenes de producción.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead><tr><th>ESTADO</th><th>ÓRDENES</th></tr></thead>
              <tbody>
                {report.production_by_status.map(({ status, total }) => (
                  <tr key={status}><td>{displayValue(status, "status")}</td><td>{total}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export function SettingsPage() {
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest("settings")
      .then(setSettings)
      .catch((requestError) => setError(requestError.message));
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const updated = await apiRequest("settings", {
        method: "PUT",
        body: JSON.stringify(settings),
      });
      setSettings(updated);
      setSuccess("La configuración se guardó correctamente.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  if (error && !settings) return <div className="login-error" role="alert">{error}</div>;
  if (!settings) return <p className="table-message">Cargando configuración...</p>;

  return (
    <section className="panel settings-panel">
      <div className="panel-header">
        <div><h3>Configuración de la empresa</h3><p>Personaliza los datos generales y el control de inventario.</p></div>
      </div>
      {error && <div className="login-error" role="alert">{error}</div>}
      {success && <div className="login-success" role="status">{success}</div>}
      <form className="user-form settings-form" onSubmit={handleSubmit}>
        <label>
          Nombre de la empresa
          <input value={settings.company_name} onChange={(event) => setSettings({ ...settings, company_name: event.target.value })} maxLength={255} required />
        </label>
        <label>
          Moneda (código ISO, por ejemplo MXN)
          <input value={settings.currency} onChange={(event) => setSettings({ ...settings, currency: event.target.value.toUpperCase() })} maxLength={3} minLength={3} required />
        </label>
        <label>
          Nivel mínimo de inventario
          <input type="number" min="0" step="0.001" value={settings.low_stock_threshold} onChange={(event) => setSettings({ ...settings, low_stock_threshold: event.target.value })} required />
        </label>
        <button className="primary-button" type="submit" disabled={saving}>
          {saving ? "Guardando..." : "Guardar configuración"}
        </button>
      </form>
    </section>
  );
}
