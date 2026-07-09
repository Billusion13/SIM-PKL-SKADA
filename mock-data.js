(function (global) {
    const STORAGE_KEY = 'pklMockDatabase';

    const initialData = {
        Users: [
            { user_id: '1', username: 'admin', password: '123456', role: 'Admin', name: 'Administrator', status: 'active' },
            { user_id: '2', username: 'kajur', password: '123456', role: 'Kajur', name: 'Kepala Jurusan', status: 'active' },
            { user_id: '3', username: 'guru', password: '123456', role: 'Guru', name: 'Guru Pembimbing', status: 'active' },
            { user_id: '4', username: 'industri', password: '123456', role: 'Industri', name: 'Perusahaan Mitra', status: 'active' },
            { user_id: '5', username: 'siswa', password: '123456', role: 'Siswa', name: 'Siswa Magang', status: 'active', nis: '1003', kelas: 'XI' }
        ],
        SystemConfig: [
            { config_id: '1', category: 'Profil Sekolah', key: 'nama_sekolah', value: 'SMK Negeri 2 Purwokerto' },
            { config_id: '2', category: 'Profil Sekolah', key: 'alamat', value: 'Jl. Jend. Sudirman No. 1' },
            { config_id: '3', category: 'Tahun Ajaran', key: 'tahun_ajaran', value: '2025/2026' },
            { config_id: '4', category: 'Konfigurasi Prakerin', key: 'kuota_prakerin', value: '120' },
            { config_id: '5', category: 'Pengaturan Notifikasi', key: 'email_admin', value: 'admin@smkn2purwokerto.sch.id' }
        ],
        Siswa: [
            { siswa_id: '1', nis: '1001', nama: 'Dwi Setiawan', jurusan: 'TKJ', kelas: 'XI', no_hp: '081234567890', dudi: 'PT. Maju Jaya' },
            { siswa_id: '2', nis: '1002', nama: 'Rina Anggraini', jurusan: 'RPL', kelas: 'XI', no_hp: '081298765432', dudi: 'PT. Cahaya Digital' }
        ],
        DUDI: [
            { dudi_id: '1', nama: 'PT. Maju Jaya', alamat: 'Jl. A No. 10', kontak: '081234567890' },
            { dudi_id: '2', nama: 'PT. Cahaya Digital', alamat: 'Jl. B No. 12', kontak: '081298765432' }
        ],
        Penempatan: [
            { penempatan_id: '1', nis: '1001', nama: 'Dwi Setiawan', dudi: 'PT. Maju Jaya', status: 'Menunggu' },
            { penempatan_id: '2', nis: '1002', nama: 'Rina Anggraini', dudi: 'PT. Cahaya Digital', status: 'Diterima' }
        ],
        Jurnal: [
            { jurnal_id: '1', nis: '1001', nama: 'Dwi Setiawan', dudi: 'PT. Maju Jaya', tanggal: '2025-09-01', status: 'Menunggu', realisasi: 'Monitoring mesin produksi.' },
            { jurnal_id: '2', nis: '1002', nama: 'Rina Anggraini', dudi: 'PT. Cahaya Digital', tanggal: '2025-09-01', status: 'Diterima', realisasi: 'Analisis website perusahaan.' }
        ],
        Absensi: [
            { absensi_id: '1', nis: '1001', nama: 'Dwi Setiawan', waktu: '08:10', status: 'Hadir' },
            { absensi_id: '2', nis: '1002', nama: 'Rina Anggraini', waktu: '08:05', status: 'Hadir' }
        ],
        Nilai: [
            { nilai_id: '1', nis: '1001', nama: 'Dwi Setiawan', tugas: 'Jurnal Harian', nilai: '88' },
            { nilai_id: '2', nis: '1002', nama: 'Rina Anggraini', tugas: 'Laporan Akhir', nilai: '90' }
        ]
    };

    const idFieldMap = {
        SystemConfig: 'config_id',
        Siswa: 'siswa_id',
        DUDI: 'dudi_id',
        Users: 'user_id',
        Penempatan: 'penempatan_id',
        Jurnal: 'jurnal_id',
        Absensi: 'absensi_id',
        Nilai: 'nilai_id'
    };

    function cloneData(value) {
        return JSON.parse(JSON.stringify(value));
    }

    function getStorageData() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
                return cloneData(initialData);
            }
            const parsed = JSON.parse(raw);
            return Object.assign({}, cloneData(initialData), parsed);
        } catch (error) {
            console.warn('MockDataService: gagal membaca localStorage, menggunakan data awal.', error);
            return cloneData(initialData);
        }
    }

    function saveStorageData(data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    function normalizeValue(value) {
        return value === undefined || value === null ? '' : String(value);
    }

    function findIdField(rows, sheetName) {
        if (!Array.isArray(rows) || rows.length === 0) {
            return idFieldMap[sheetName] || 'id';
        }
        const keys = Object.keys(rows[0]);
        return keys.find((k) => /_id$|id$/i.test(k)) || idFieldMap[sheetName] || keys[0] || 'id';
    }

    function getRows(sheetName) {
        const data = getStorageData();
        return cloneData(data[sheetName] || []);
    }

    function persistRows(sheetName, rows) {
        const data = getStorageData();
        data[sheetName] = rows;
        saveStorageData(data);
    }

    function getAll(sheetName) {
        return Promise.resolve({ status: 'success', data: { rows: getRows(sheetName) } });
    }

    function getById(sheetName, idValue) {
        const rows = getRows(sheetName);
        const idField = findIdField(rows, sheetName);
        const row = rows.find((r) => normalizeValue(r[idField]) === normalizeValue(idValue));
        return Promise.resolve({ status: 'success', data: { row: cloneData(row) } });
    }

    function buildNewId(sheetName, rows) {
        const idField = findIdField(rows, sheetName);
        const values = rows
            .map((r) => normalizeValue(r[idField]))
            .filter((v) => v !== '')
            .map((v) => Number(v))
            .filter((v) => Number.isFinite(v));
        const max = values.length ? Math.max(...values) : 0;
        return String(max + 1);
    }

    function insert(sheetName, payload) {
        const rows = getRows(sheetName);
        const idField = findIdField(rows, sheetName);
        const normalizedPayload = cloneData(payload);
        if (!normalizedPayload[idField]) {
            normalizedPayload[idField] = buildNewId(sheetName, rows);
        }
        rows.push(normalizedPayload);
        persistRows(sheetName, rows);
        return Promise.resolve({ status: 'success', data: { row: cloneData(normalizedPayload) } });
    }

    function update(sheetName, idValue, payload) {
        const rows = getRows(sheetName);
        const idField = findIdField(rows, sheetName);
        const index = rows.findIndex((r) => normalizeValue(r[idField]) === normalizeValue(idValue));
        if (index === -1) {
            return Promise.resolve({ status: 'error', message: 'Data tidak ditemukan.' });
        }
        const current = rows[index];
        const updated = Object.assign({}, current, cloneData(payload), { [idField]: current[idField] });
        rows[index] = updated;
        persistRows(sheetName, rows);
        return Promise.resolve({ status: 'success', data: { row: cloneData(updated) } });
    }

    function remove(sheetName, idValue) {
        const rows = getRows(sheetName);
        const idField = findIdField(rows, sheetName);
        const filtered = rows.filter((r) => normalizeValue(r[idField]) !== normalizeValue(idValue));
        if (filtered.length === rows.length) {
            return Promise.resolve({ status: 'error', message: 'Data tidak ditemukan.' });
        }
        persistRows(sheetName, filtered);
        return Promise.resolve({ status: 'success', data: { rowCount: filtered.length } });
    }

    function login(username, password) {
        const rows = getRows('Users');
        const user = rows.find((u) => String(u.username).toLowerCase() === String(username).toLowerCase() && String(u.password) === String(password));
        if (!user) {
            return Promise.resolve({ status: 'error', message: 'Username atau password tidak cocok.' });
        }
        const userCopy = cloneData(user);
        delete userCopy.password;
        return Promise.resolve({ status: 'success', data: { user: userCopy } });
    }

    function buildDashboardData(role) {
        const siswa = getRows('Siswa');
        const dudi = getRows('DUDI');
        const penempatan = getRows('Penempatan');
        const jurnal = getRows('Jurnal');
        const absensi = getRows('Absensi');

        const byJurusan = ['TKJ', 'RPL', 'Multimedia', 'Akuntansi', 'Pemasaran', 'Perhotelan'];
        const jurusanCounts = byJurusan.map((jurusan) => siswa.filter((item) => item.jurusan === jurusan).length);

        const pendingPlacement = penempatan.filter((item) => item.status.toLowerCase().includes('menunggu')).length;
        const pendingJournals = jurnal.filter((item) => item.status.toLowerCase().includes('menunggu')).length;
        const activeGuru = 8;
        const totalAbsensi = absensi.length;
        const totalJurnal = jurnal.length;
        const companyCount = dudi.length;

        const recentActivity = penempatan.slice(0, 4).map((item, index) => ({
            icon: ['fa-clipboard-list', 'fa-briefcase', 'fa-user-check', 'fa-calendar-check'][index % 4],
            title: `Penempatan siswa ${item.nama}`,
            description: `Status ${item.status} di ${item.dudi}`,
            meta: `NIS ${item.nis}`
        }));

        const firstSiswa = siswa[0] || { nama: 'Belum ada', dudi: '-', nis: '-', jurusan: 'TKJ' };

        switch (role) {
            case 'Admin':
                return {
                    stats: {
                        totalSiswa: siswa.length,
                        totalDudi: dudi.length,
                        placementRate: siswa.length ? Math.round((siswa.length - pendingPlacement) / siswa.length * 100) : 0,
                        pendingPlacement
                    },
                    chart: {
                        labels: byJurusan,
                        datasets: [
                            { label: 'Sudah Ditempatkan', data: jurusanCounts, backgroundColor: '#2563eb' },
                            { label: 'Belum Penempatan', data: jurusanCounts.map((count) => Math.max(0, 10 - count)), backgroundColor: '#cbd5e1' }
                        ]
                    },
                    recentActivity
                };
            case 'Kajur':
                return {
                    stats: {
                        totalSiswa: siswa.length,
                        pendingPlacement,
                        activeGuru
                    },
                    approvals: penempatan.map((item) => ({ nama: item.nama, nis: item.nis, kelas: siswa.find((s) => s.nis === item.nis)?.kelas || '-', dudi: item.dudi, jalur: item.status }))
                };
            case 'Siswa':
                return {
                    status: {
                        label: 'Aktif',
                        message: `Jurnal Anda terakhir diperbarui untuk perusahaan ${firstSiswa.dudi}.`,
                        company: firstSiswa.dudi || '-'
                    },
                    stats: {
                        totalAbsensi,
                        totalJurnal
                    }
                };
            case 'Guru':
                return {
                    stats: {
                        totalSiswa: siswa.length,
                        pendingValidation: pendingJournals,
                        monitoringSchedule: 5
                    },
                    journals: jurnal.slice(0, 3).map((item) => ({
                        nama: item.nama,
                        dudi: item.dudi,
                        tanggal: item.tanggal,
                        status: item.status,
                        realisasi: item.realisasi
                    }))
                };
            case 'Industri':
                return {
                    stats: {
                        totalSiswa: penempatan.filter((item) => item.dudi === 'PT. Maju Jaya').length || siswa.length,
                        attendanceRate: 92,
                        pendingJournals
                    },
                    attendance: absensi.slice(0, 3).map((item) => ({
                        initials: item.nama.split(' ').map((p) => p[0]).join('').slice(0, 2),
                        nama: item.nama,
                        waktu: item.waktu,
                        status: item.status
                    }))
                };
            default:
                return {
                    stats: {
                        totalSiswa: siswa.length,
                        totalDudi: dudi.length,
                        placementRate: 0,
                        pendingPlacement
                    },
                    chart: {
                        labels: byJurusan,
                        datasets: [
                            { label: 'Sudah Ditempatkan', data: jurusanCounts, backgroundColor: '#2563eb' },
                            { label: 'Belum Penempatan', data: jurusanCounts.map((count) => Math.max(0, 10 - count)), backgroundColor: '#cbd5e1' }
                        ]
                    },
                    recentActivity
                };
        }
    }

    function dashboard(role) {
        return Promise.resolve({ status: 'success', data: buildDashboardData(role) });
    }

    global.MockDataService = {
        login,
        getAll,
        getById,
        insert,
        update,
        delete: remove,
        dashboard
    };
})(window);
