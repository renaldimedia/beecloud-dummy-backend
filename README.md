# Beecloud Dummy API

Simulasi REST API Beecloud menggunakan Express.js.  
Dibuat berdasarkan spec file `beecloud.apib`.

---

## Instalasi & Menjalankan

```bash
npm install
node index.js
# Server berjalan di http://localhost:3000
```

---

## Autentikasi

Semua endpoint membutuhkan Bearer Token di header `Authorization`.

```
Authorization: Bearer BEE-API-KEY-DUMMY-2024
```

Request tanpa token atau token salah → `401 Unauthorized`.

---

## Endpoint

### 1. GET /api/item — Daftar Semua Item

```bash
curl -X GET http://localhost:3000/api/item \
  -H "Authorization: Bearer BEE-API-KEY-DUMMY-2024"
```

**Response:**
```json
{
  "status": true,
  "data": [
    {
      "id": 3,
      "code": "001003",
      "name1": "Dualshock PS3",
      "unitdesc": "PCS",
      "issale": true,
      "isstock": true,
      "active": true,
      ...
    }
  ]
}
```

---

### 2. GET /api/item/:id — Detail Item by ID

```bash
curl -X GET http://localhost:3000/api/item/10 \
  -H "Authorization: Bearer BEE-API-KEY-DUMMY-2024"
```

**Item ID yang tersedia:** `3`, `10`, `83`, `238`, `276`

---

### 3. GET /api/price — Harga Item

```bash
# Semua harga
curl -X GET http://localhost:3000/api/price \
  -H "Authorization: Bearer BEE-API-KEY-DUMMY-2024"

# Filter by item_id
curl -X GET "http://localhost:3000/api/price?item_id=10" \
  -H "Authorization: Bearer BEE-API-KEY-DUMMY-2024"
```

**Response:**
```json
{
  "status": true,
  "data": [
    {
      "item_id": 10,
      "price1": "123000.0000",
      "price2": "115000.0000",
      "price3": "110000.0000",
      "crcid": "IDR",
      ...
    }
  ]
}
```

---

### 4. GET /api/stock — Stok Item

```bash
# Semua stok
curl -X GET http://localhost:3000/api/stock \
  -H "Authorization: Bearer BEE-API-KEY-DUMMY-2024"

# Filter by item_id
curl -X GET "http://localhost:3000/api/stock?item_id=3" \
  -H "Authorization: Bearer BEE-API-KEY-DUMMY-2024"

# Filter by item_id + wh_id
curl -X GET "http://localhost:3000/api/stock?item_id=3&wh_id=1" \
  -H "Authorization: Bearer BEE-API-KEY-DUMMY-2024"

# Filter by lastupdate
curl -X GET "http://localhost:3000/api/stock?lastupdate=2024-02-01" \
  -H "Authorization: Bearer BEE-API-KEY-DUMMY-2024"
```

**Response:**
```json
{
  "status": "true",
  "data": [
    {
      "item_id": 3,
      "wh_id": 1,
      "qty": "20.0000",
      "avgcost": "299855.2297",
      "itemid": "001003",
      "whid": "01",
      ...
    }
  ]
}
```

---

### 5. GET /api/so — Daftar Order Penjualan

```bash
# Semua SO
curl -X GET http://localhost:3000/api/so \
  -H "Authorization: Bearer BEE-API-KEY-DUMMY-2024"

# Filter by status (N = belum lunas, F = lunas)
curl -X GET "http://localhost:3000/api/so?status=N" \
  -H "Authorization: Bearer BEE-API-KEY-DUMMY-2024"
```

---

### 6. POST /api/so — Buat Order Penjualan Baru

Kirim `trxno: "AUTO"` supaya server generate nomor transaksi otomatis.

```bash
curl -X POST http://localhost:3000/api/so \
  -H "Authorization: Bearer BEE-API-KEY-DUMMY-2024" \
  -H "Content-Type: application/json" \
  -d '{
    "soarray": [
      {
        "bp_id": "6",
        "branch_id": 1,
        "crc_id": "1",
        "discexp": "0",
        "isvoid": false,
        "srep_id": 1,
        "subtotal": "7500",
        "taxamt": "750",
        "taxed": true,
        "taxinc": false,
        "total": "8250",
        "trxdate": "2024-04-19 10:00:00",
        "trxno": "AUTO",
        "sods": [
          {
            "dno": "1",
            "item_id": "83",
            "itemname": "Artline 660 Fluorescent Kuning",
            "qty": "1",
            "unit": "251",
            "conv": "1",
            "listprice": "7500",
            "baseprice": "7500",
            "subtotal": "7500",
            "basesubtotal": "7500",
            "discexp": "0",
            "discamt": "0",
            "totaldiscamt": "0",
            "tax_code": "PPN",
            "taxableamt": "7500",
            "taxamt": "750",
            "basetotaltaxamt": "750",
            "basefistotaltaxamt": "750",
            "wh_id": 1
          }
        ]
      }
    ]
  }'
```

**Response 201:**
```json
{
  "status": "true",
  "data": "200"
}
```

---

### 7. GET /api/sod — Detail SO

```bash
# By so_id
curl -X GET "http://localhost:3000/api/sod?so_id=150" \
  -H "Authorization: Bearer BEE-API-KEY-DUMMY-2024"

# By nomor transaksi
curl -X GET "http://localhost:3000/api/sod?so_no=SO00001009" \
  -H "Authorization: Bearer BEE-API-KEY-DUMMY-2024"
```

---

## Sample Data (Item ID & Harga)

| ID  | Kode   | Nama Item                    | Unit | Harga (price1)  | Stok (Gudang 01) |
|-----|--------|------------------------------|------|-----------------|------------------|
| 3   | 001003 | Dualshock PS3                | PCS  | Rp 350.000      | 20               |
| 10  | 001010 | Kabel USB Type-C             | PCS  | Rp 123.000      | 150              |
| 83  | 001083 | Artline 660 Fluorescent Kuning | PCS | Rp 7.500       | 500              |
| 238 | 000061 | Buku Tulis A5 40 Lembar      | PCS  | Rp 20.460       | 300              |
| 276 | 001175 | Laptop Asus VivoBook 14      | UNIT | Rp 6.600.000    | 8                |

---

## Contoh Response 401 (Token Salah)

```json
{
  "status": false,
  "data": {
    "type": "yii\\web\\UnauthorizedHttpException",
    "name": "Unauthorized",
    "message": "You are requesting with an invalid access token.",
    "code": 0,
    "status": 401
  }
}
```
