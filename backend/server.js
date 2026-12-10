
const express = require('express');
const cors = require('cors');
const pool = require('./db');
const path = require('path');

const app = express();

app.use('/frontend', express.static(path.join(__dirname, '../frontend')));

app.use(cors());
app.use(express.json());

const PORT = 3000;

// ===============================
// API ALAT
// ===============================

// GET seluruh alat
app.get('/api/alat', async (req, res) => {
    try {
        const result = await pool.query(`
           SELECT a.id_alat, k.nama_kategori, a.nama_alat, a.kondisi, a.stok, a.lokasi
           FROM alat a
           INNER JOIN kategori_alat k
           ON k.id_kategori= a.id_kategori ORDER BY id_alat
        `);

        res.status(200).json(result.rows);

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Gagal mengambil data alat',
            error: error.message
        });
    }
});

// GET alat berdasarkan ID
app.get('/api/alat/:id', async (req, res) => {
    const id = parseInt(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID alat harus berupa bilangan bulat positif'
        });
    }

    try {
        const result = await pool.query(
            'SELECT * FROM alat WHERE id_alat = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'alat tidak ditemukan'
            });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Gagal mengambil alat:', error);
        res.status(500).json({
            message: 'Terjadi kesalahan saat mengambil data alat'
        });
    }
});

// POST menambahkan alat
app.post('/api/alat', async (req, res) => {
    const { nama_alat, kondisi, stok, lokasi, id_kategori } = req.body;

    if (
        typeof nama_alat !== 'string' ||
        nama_alat.trim() === '' ||
        typeof kondisi !== 'string' ||
        !Number.isInteger(stok) ||
        stok < 0 ||
        typeof lokasi !== 'string' ||
        lokasi.trim() === '' ||
        !Number.isInteger(id_kategori) ||
        id_kategori <= 0
    ) {
        return res.status(400).json({
            message: 'Data alat tidak valid'
        });
    }

    try {
        const result = await pool.query(
            `INSERT INTO alat
            (nama_alat, kondisi, stok, lokasi, id_kategori)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [
                
                
                nama_alat.trim(),
                kondisi.trim(),
                stok,
                lokasi.trim(),
                id_kategori
            ]
        );

        res.status(201).json({
            message: 'Alat berhasil ditambahkan',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Gagal menambahkan alat:', error.message);
        res.status(500).json({
            message: 'Terjadi kesalahan saat menambahkan alat'
        });
    }
});

// PUT memperbarui alat
app.put('/api/alat/:id_alat', async (req, res) => {
    const id = Number(req.params.id_alat);
    const { id_kategori, nama_alat, kondisi, stok, lokasi } = req.body;

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID alat tidak valid'
        });
    }

    if (
        typeof nama_alat !== 'string' ||
        nama_alat.trim() === '' ||
        typeof kondisi !== 'string' ||
        kondisi.trim() === '' ||
        !Number.isInteger(stok) ||
        stok < 0 ||
        typeof lokasi !== 'string' ||
        lokasi.trim() === '' ||
        !Number.isInteger(id_kategori) ||
        id_kategori <= 0
    ) {
        return res.status(400).json({
            message: 'Data alat tidak valid'
        });
    }

    try {
        const result = await pool.query(
            `UPDATE alat
            SET 
                id_kategori = $1,
                nama_alat = $2,
                kondisi = $3,
                stok = $4,
                lokasi = $5
            WHERE id_alat = $6

            RETURNING *`,
            [
                
                id_kategori,
                nama_alat.trim(), 
                kondisi.trim(),
                stok, 
                lokasi.trim(),
                id

            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Alat tidak ditemukan'
            });
        }

        res.status(200).json({
            message: 'Alat berhasil diperbarui',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Gagal memperbarui alat:', error.message);
        res.status(500).json({
            message: 'Terjadi kesalahan saat memperbarui alat'
        });
    }
});

//DELETE menghapus alat
app.delete('/api/alat/:id_alat', async (req, res) => {
    const id_alat= Number(req.params.id_alat);

    // Memeriksa ID sebelum query dijalankan
    if (!Number.isInteger(id_alat) || id_alat <= 0) {
        return res.status(400).json({
            message: 'ID alat tidak valid'
        });
    }
       try {
        const result = await pool.query(
            'DELETE FROM alat WHERE id_alat = $1 RETURNING *',
            [id_alat]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: 'alat tidak ditemukan'
            });
        }

        res.status(200).json({
            message: 'alat berhasil dihapus'
        });
    } catch (error) {
        console.error('Gagal menghapus alat:', error.message);
        res.status(500).json({
            message: 'Terjadi kesalahan saat menghapus alat'
       });
      }
   });


// ===============================
// API KATEGORI
// ===============================

// GET seluruh kategori
app.get('/api/kategori', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM kategori_alat ORDER BY id_kategori'
        );

        res.status(200).json(result.rows);
    } catch (error) {
        console.error('Gagal mengambil seluruh kategori:', error.message);
        res.status(500).json({
            message: 'Terjadi kesalahan saat mengambil data kategori'
        });
    }
});

// GET kategori berdasarkan ID
app.get('/api/kategori/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID kategori tidak valid'
        });
    }

    try {
        const result = await pool.query(
            'SELECT * FROM kategori_alat WHERE id_kategori = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Kategori tidak ditemukan'
            });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Gagal mengambil kategori:', error.message);
        res.status(500).json({
            message: 'Terjadi kesalahan saat mengambil data kategori'
        });
    }
});

// ==============================
// API PEMINJAMAN
// ==============================

// GET seluruh Peminjaman
app.get('/api/peminjaman', async (req, res) => {
    try {
        const result = await pool.query(`

    select p.id_peminjaman,
           p.id_alat,
           a.nama_alat,
           p.nama_peminjam,
	       p.kelas,
	       p.tanggal_pinjam,
           p.tanggal_kembali,
	       p.jumlah,
	       p.status
    from peminjaman p
    join alat a on p.id_alat = a.id_alat
    order by p.id_peminjaman ASC
;
`);

        res.status(200).json(result.rows);

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Gagal mengambil data peminjaman',
            error: error.message
        });
    }
});

// GET peminjaman berdasarkan ID
app.get('/api/peminjaman/:id', async (req, res) => {
    const id = parseInt(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID peminjaman harus berupa bilangan bulat positif'
        });
    }

    try {
        const result = await pool.query(
            'SELECT * FROM peminjaman WHERE id_peminjaman = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'peminjaman tidak ditemukan'
            });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Gagal mengambil peminjaman:', error);
        res.status(500).json({
            message: 'Terjadi kesalahan saat mengambil data peminjaman'
        });
    }
});

// POST menambahkan peminjaman
app.post('/api/peminjaman', async (req, res) => {
    const { id_alat, nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah, status } = req.body;

    try {
        const result = await pool.query(
            `INSERT INTO peminjaman
            (id_alat, nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah, status)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *`,
            [   
                id_alat,
                nama_peminjam.trim(), 
                kelas,
                tanggal_pinjam, 
                tanggal_kembali,
                jumlah,
                status
                
            ]
        );

        res.status(201).json({
            message: 'peminjaman berhasil ditambahkan',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Gagal menambahkan peminjaman:', error.message);
        res.status(500).json({
            message: 'Terjadi kesalahan saat menambahkan peminjaman'
        });
    }
});

// PUT memperbarui peminjaman
app.put('/api/peminjaman/:id', async (req, res) => {
    const id_peminjaman = Number(req.params.id);

    const { id_alat, nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah, status } = req.body;

    if (!Number.isSafeInteger(id_peminjaman) || id_peminjaman <= 0) {
        return res.status(400).json({
            message: 'ID peminjaman tidak valid'
        });
    }

    try {
        const result = await pool.query(
            `UPDATE peminjaman
            SET 
                id_alat = $1,
                nama_peminjam = $2,
                kelas = $3,
                tanggal_pinjam = $4,
                tanggal_kembali = $5,
                jumlah= $6,
                status = $7
            WHERE id_peminjaman = $8

            RETURNING *`,
            [
               
                id_alat,
                nama_peminjam.trim(), 
                kelas,
                tanggal_pinjam,
                tanggal_kembali,
                jumlah,
                status,
                id_peminjaman
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'peminjaman tidak ditemukan'
            });
        }

        res.status(200).json({
            message: 'peminjaman berhasil diperbarui',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Gagal memperbarui peminjaman:', error.message);
        res.status(500).json({
            message: 'Terjadi kesalahan saat memperbarui peminjaman'
        });
    }
});

//DELETE menghapus peminjaman
app.delete('/api/peminjaman/:id_peminjaman', async (req, res) => {
    const id_peminjaman= Number(req.params.id_peminjaman);

    // Memeriksa ID sebelum query dijalankan
    if (!Number.isInteger(id_peminjaman) || id_peminjaman <= 0) {
        return res.status(400).json({
            message: 'ID peminjaman tidak valid'
        });
    }
       try {
        const result = await pool.query(
            'DELETE FROM peminjaman WHERE id_peminjaman = $1 RETURNING *',
            [id_peminjaman]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: 'peminjaman tidak ditemukan'
            });
        }

        res.status(200).json({
            message: 'peminjaman berhasil dihapus'
        });
    } catch (error) {
        console.error('Gagal menghapus peminjaman:', error.message);
        res.status(500).json({
            message: 'Terjadi kesalahan saat menghapus peminjaman'
       });
      }
   });

// ===============================
// MENJALANKAN SERVER
// ===============================

app.listen(PORT, () => {
    console.log(`Server berjalan di port ${PORT}`);
});
