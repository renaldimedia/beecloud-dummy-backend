/**
 * =====================================================================
 *  Beecloud Dummy API — Express.js Simulator
 *  Endpoints yang diimplementasi:
 *    GET  /api/item          — Daftar semua item
 *    GET  /api/item/:id      — Detail item by ID
 *    GET  /api/price         — Daftar harga item (+ filter ?item_id)
 *    GET  /api/stock         — Daftar stok item  (+ filter ?item_id, ?lastupdate)
 *    GET  /api/so            — Daftar order penjualan
 *    POST /api/so            — Tambah order penjualan
 *
 *  Auth: Bearer token di header Authorization
 *  Token valid: "BEE-API-KEY-DUMMY-2024"  (hardcoded)
 * =====================================================================
 */

const express = require("express");
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Import sample data ──────────────────────────────────────────────
const db = require("./data");

// ── Hardcoded valid API token ────────────────────────────────────────
const VALID_TOKEN = "BEE-API-KEY-DUMMY-2024";

// =====================================================================
// MIDDLEWARE: Bearer Token Authentication
// =====================================================================
function authenticate(req, res, next) {
  const authHeader = req.headers["authorization"] || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : null;

  if (!token || token !== VALID_TOKEN) {
    return res.status(401).json({
      status: false,
      data: {
        type: "yii\\web\\UnauthorizedHttpException",
        name: "Unauthorized",
        message: "You are requesting with an invalid access token.",
        code: 0,
        status: 401,
      },
    });
  }

  next();
}

// =====================================================================
// HELPER: Buat response sukses standar Beecloud
// =====================================================================
const ok = (res, data) => res.json({ status: true, data });
const created = (res, data) => res.status(201).json({ status: "true", data });

// =====================================================================
// GROUP: ITEM
// =====================================================================

/**
 * GET /api/item
 * Daftar semua item
 */
app.get("/api/item", authenticate, (req, res) => {
  ok(res, db.items);
});

/**
 * GET /api/item/:id
 * Detail item by ID
 */
app.get("/api/item/:id", authenticate, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const item = db.items.find((i) => i.id === id);

  if (!item) {
    return res.status(404).json({
      status: false,
      data: {
        name: "Not Found",
        message: `Item dengan ID ${id} tidak ditemukan.`,
        status: 404,
      },
    });
  }

  // API Beecloud membungkus single item dalam array
  ok(res, [item]);
});

// =====================================================================
// GROUP: HARGA ITEM
// =====================================================================

/**
 * GET /api/price
 * Daftar semua harga item
 * Query param opsional: ?item_id=3
 */
app.get("/api/price", authenticate, (req, res) => {
  const { item_id } = req.query;

  let result = db.prices;
  if (item_id) {
    result = result.filter((p) => p.item_id === parseInt(item_id, 10));
  }

  ok(res, result);
});

// =====================================================================
// GROUP: STOK
// =====================================================================

/**
 * GET /api/stock
 * Daftar semua stok item di gudang
 * Query params opsional:
 *   ?item_id=3
 *   ?lastupdate=2024-01-01 00:00:00   (filter updated_at >= lastupdate)
 *   ?wh_id=1
 */
app.get("/api/stock", authenticate, (req, res) => {
  const { item_id, lastupdate, wh_id } = req.query;

  let result = db.stocks;

  if (item_id) {
    result = result.filter((s) => s.item_id === parseInt(item_id, 10));
  }
  if (wh_id) {
    result = result.filter((s) => s.wh_id === parseInt(wh_id, 10));
  }
  if (lastupdate) {
    const since = new Date(lastupdate);
    result = result.filter((s) => new Date(s.updated_at) >= since);
  }

  // API Beecloud pakai status string "true" untuk endpoint ini
  res.json({ status: "true", data: result });
});

// =====================================================================
// GROUP: ORDER PENJUALAN (SO)
// =====================================================================

/**
 * GET /api/so
 * Daftar order penjualan (ringkasan, tanpa sods detail)
 * Query param opsional: ?status=N|F  ?active=true|false
 */
app.get("/api/so", authenticate, (req, res) => {
  const { status, active } = req.query;

  let result = db.salesOrders;

  if (status) {
    result = result.filter((o) => o.status === status.toUpperCase());
  }
  if (active !== undefined) {
    const isActive = active === "true";
    result = result.filter((o) => o.active === isActive);
  }

  // Kembalikan hanya field ringkasan (sesuai contoh di apib)
  const summary = result.map(({ trxno, trxdate, customer, cabang, sales, total, status, active }) => ({
    trxno,
    trxdate,
    customer,
    cabang,
    sales,
    total: `${parseFloat(total).toFixed(4)}`,
    status,
    active,
  }));

  ok(res, summary);
});

/**
 * POST /api/so
 * Tambah order penjualan baru
 *
 * Request body (application/json):
 * {
 *   "soarray": [{
 *     "bp_id": "6",
 *     "branch_id": 1,
 *     "crc_id": "1",
 *     "discexp": "0",
 *     "isvoid": false,
 *     "srep_id": 1,
 *     "subtotal": "7500",
 *     "taxamt": "750",
 *     "taxed": true,
 *     "taxinc": false,
 *     "total": "8250",
 *     "trxdate": "2024-04-19 10:00:00",
 *     "trxno": "AUTO",          ← kirim "AUTO" supaya server generate nomor
 *     "sods": [{
 *       "dno": "1",
 *       "item_id": "83",
 *       "itemname": "Artline 660 Fluorescent Kuning",
 *       "qty": "1",
 *       "unit": "251",
 *       "conv": "1",
 *       "listprice": "7500",
 *       "baseprice": "7500",
 *       "subtotal": "7500",
 *       "basesubtotal": "7500",
 *       "discexp": "0",
 *       "discamt": "0",
 *       "totaldiscamt": "0",
 *       "tax_code": "PPN",
 *       "taxableamt": "7500",
 *       "taxamt": "750",
 *       "basetotaltaxamt": "750",
 *       "basefistotaltaxamt": "750",
 *       "wh_id": 1
 *     }]
 *   }]
 * }
 */
app.post("/api/so", authenticate, (req, res) => {
  const { soarray } = req.body;

  // ── Validasi dasar ──────────────────────────────────────────────
  if (!soarray || !Array.isArray(soarray) || soarray.length === 0) {
    return res.status(400).json({
      status: false,
      data: {
        name: "Bad Request",
        message: "Field 'soarray' harus berupa array dan tidak boleh kosong.",
        status: 400,
      },
    });
  }

  const errors = [];
  const createdIds = [];

  soarray.forEach((so, idx) => {
    // Validasi required fields
    if (!so.bp_id)    errors.push(`soarray[${idx}]: bp_id wajib diisi`);
    if (!so.trxdate)  errors.push(`soarray[${idx}]: trxdate wajib diisi`);
    if (!so.total)    errors.push(`soarray[${idx}]: total wajib diisi`);
    if (!so.sods || !Array.isArray(so.sods) || so.sods.length === 0)
      errors.push(`soarray[${idx}]: sods wajib diisi dan tidak boleh kosong`);
  });

  if (errors.length > 0) {
    return res.status(400).json({
      status: false,
      data: { name: "Bad Request", message: errors.join("; "), status: 400 },
    });
  }

  // ── Simpan ke in-memory store ───────────────────────────────────
  soarray.forEach((so) => {
    const newId = db.incrementSoId();

    // Generate trxno jika dikirim "AUTO"
    const trxno =
      so.trxno === "AUTO" || !so.trxno
        ? `SO/DUMMY${String(newId).padStart(6, "0")}`
        : so.trxno;

    // Cari nama customer berdasarkan bp_id (simulasi join)
    const customerMap = {
      "6": "PT Maju Bersama",
      "587": "CV Sinar Abadi",
      "2179": "Hafiz",
    };
    const customer = customerMap[String(so.bp_id)] || `Customer-${so.bp_id}`;

    const newSO = {
      id: newId,
      trxno,
      trxdate: so.trxdate,
      bp_id: parseInt(so.bp_id, 10),
      customer,
      branch_id: so.branch_id || null,
      cabang: so.branch_id === 1 ? "Jakarta Pusat" : null,
      srep_id: so.srep_id || null,
      sales: so.srep_id === 1 ? "Andi Wijaya" : so.srep_id === 2 ? "Budi Santoso" : null,
      crc_id: parseInt(so.crc_id, 10) || 1,
      discexp: so.discexp || "0",
      isvoid: so.isvoid || false,
      subtotal: parseFloat(so.subtotal || 0).toFixed(4),
      taxamt: parseFloat(so.taxamt || 0).toFixed(4),
      taxed: so.taxed || false,
      taxinc: so.taxinc || false,
      total: parseFloat(so.total || 0).toFixed(4),
      status: "N",
      active: true,
      created_at: new Date().toISOString().replace("T", " ").substring(0, 19),
      updated_at: new Date().toISOString().replace("T", " ").substring(0, 19),
      sods: (so.sods || []).map((d) => ({
        so_id: newId,
        dno: parseInt(d.dno, 10),
        item_id: parseInt(d.item_id, 10),
        wh_id: parseInt(d.wh_id, 10) || 1,
        itemname: d.itemname || "",
        pid: d.pid || "",
        qty: parseFloat(d.qty || 0).toFixed(4),
        unit: parseInt(d.unit, 10),
        conv: parseFloat(d.conv || 1).toFixed(4),
        qtyx: "0.0000",
        cost: "0.0000",
        qtyondo: "0.0000",
        qtyxondo: "0.0000",
        qtydelivered: "0.0000",
        qtyxdelivered: "0.0000",
        qtybo: "0.0000",
        qtyxbo: "0.0000",
        baseprice: parseFloat(d.baseprice || 0).toFixed(4),
        listprice: parseFloat(d.listprice || 0).toFixed(4),
        discexp: d.discexp || "0",
        discamt: parseFloat(d.discamt || 0).toFixed(4),
        totaldiscamt: parseFloat(d.totaldiscamt || 0).toFixed(4),
        disc2amt: "0.0000",
        totaldisc2amt: "0.0000",
        taxableamt: parseFloat(d.taxableamt || 0).toFixed(4),
        taxamt: parseFloat(d.taxamt || 0).toFixed(4),
        totaltaxamt: parseFloat(d.taxamt || 0).toFixed(4),
        basetotaltaxamt: parseFloat(d.basetotaltaxamt || 0).toFixed(4),
        basefistotaltaxamt: parseFloat(d.basefistotaltaxamt || 0).toFixed(4),
        subtotal: parseFloat(d.subtotal || 0).toFixed(4),
        basesubtotal: parseFloat(d.basesubtotal || 0).toFixed(4),
        dnote: d.dnote || "",
        tax_code: d.tax_code || null,
        prj_id: null,
        dept_id: null,
        sq_id: null,
        sq_dno: null,
        reqdate: null,
      })),
    };

    db.salesOrders.push(newSO);
    createdIds.push(String(newId));
  });

  // Response 201 sesuai spec apib
  created(res, createdIds.join(","));
});

/**
 * GET /api/sod
 * Detail order penjualan (sods) by so_id atau so_no
 * Query params: ?so_id=150  atau  ?so_no=SO00001009
 */
app.get("/api/sod", authenticate, (req, res) => {
  const { so_id, so_no } = req.query;

  if (!so_id && !so_no) {
    return res.status(400).json({
      status: false,
      data: {
        name: "Bad Request",
        message: "Salah satu parameter so_id atau so_no harus diisi.",
        status: 400,
      },
    });
  }

  const so = so_id
    ? db.salesOrders.find((o) => o.id === parseInt(so_id, 10))
    : db.salesOrders.find((o) => o.trxno === so_no);

  if (!so) {
    return res.status(404).json({
      status: false,
      data: { name: "Not Found", message: "Order penjualan tidak ditemukan.", status: 404 },
    });
  }

  // Sesuai format response di apib (nested data.data)
  ok(res, {
    status: true,
    message: "success",
    data: so.sods,
  });
});

// =====================================================================
// ROOT — info endpoint
// =====================================================================
app.get("/", (req, res) => {
  res.json({
    name: "Beecloud Dummy API",
    version: "1.0.0",
    description: "Simulasi API Beecloud untuk development & testing",
    auth: {
      type: "Bearer Token",
      header: "Authorization: Bearer BEE-API-KEY-DUMMY-2024",
    },
    endpoints: [
      { method: "GET",  path: "/api/item",          description: "Daftar semua item" },
      { method: "GET",  path: "/api/item/:id",       description: "Detail item by ID" },
      { method: "GET",  path: "/api/price",          description: "Harga item (opsional: ?item_id)" },
      { method: "GET",  path: "/api/stock",          description: "Stok item (opsional: ?item_id, ?wh_id, ?lastupdate)" },
      { method: "GET",  path: "/api/so",             description: "Daftar order penjualan (opsional: ?status, ?active)" },
      { method: "POST", path: "/api/so",             description: "Buat order penjualan baru (body: { soarray: [...] })" },
      { method: "GET",  path: "/api/sod",            description: "Detail SO (wajib: ?so_id atau ?so_no)" },
    ],
  });
});

// =====================================================================
// START SERVER
// =====================================================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀  Beecloud Dummy API berjalan di http://localhost:${PORT}`);
  console.log(`🔑  API Token: BEE-API-KEY-DUMMY-2024`);
  console.log(`📄  Info endpoint: GET http://localhost:${PORT}/\n`);
});
