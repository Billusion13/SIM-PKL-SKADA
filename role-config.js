window.roleConfig = {
    Admin: {
        name: 'Administrator',
        roleName: 'Sistem Admin',
        menus: [
            { id: 'dashboard', icon: 'fa-chart-pie', text: 'Dashboard', active: true },
            { id: 'master-data-siswa', icon: 'fa-users', text: 'Master Data Siswa' },
            { id: 'master-data-dudi', icon: 'fa-building', text: 'Master Data DUDI' },
            { id: 'manajemen-surat', icon: 'fa-file-signature', text: 'Manajemen Surat' },
            { id: 'rekapitulasi-excel', icon: 'fa-file-excel', text: 'Rekapitulasi (Excel)' }
            ,{ id: 'settings', icon: 'fa-gear', text: 'Setting', access: 'Admin' }
        ]
    },
    Kajur: {
        name: 'Kajur RPL',
        roleName: 'Ketua Jurusan',
        menus: [
            { id: 'dashboard-overview', icon: 'fa-chart-pie', text: 'Dashboard Overview', active: true },
            { id: 'approval-penempatan', icon: 'fa-list-check', text: 'Approval Penempatan' },
            { id: 'monitoring-guru', icon: 'fa-chalkboard-user', text: 'Monitoring Guru' },
            { id: 'peta-sebaran', icon: 'fa-map-location-dot', text: 'Peta Sebaran Lokasi' }
        ]
    },
    Siswa: {
        name: 'Ahmad Budi',
        roleName: 'Siswa / Peserta',
        menus: [
            { id: 'dashboard-siswa', icon: 'fa-house-user', text: 'Dashboard Siswa', active: true },
            { id: 'pengajuan-lokasi', icon: 'fa-file-contract', text: 'Pengajuan Lokasi' },
            { id: 'absensi-gps', icon: 'fa-location-dot', text: 'Absensi (GPS)' },
            { id: 'jurnal-harian', icon: 'fa-book-journal-whills', text: 'Isi Jurnal Harian' },
            { id: 'sertifikat', icon: 'fa-star', text: 'Cetak Sertifikat' }
        ]
    },
    Guru: {
        name: 'Bpk. Hendra, S.Kom',
        roleName: 'Guru Pembimbing',
        menus: [
            { id: 'dashboard-guru', icon: 'fa-chart-pie', text: 'Dashboard Guru', active: true },
            { id: 'daftar-siswa', icon: 'fa-users-viewfinder', text: 'Daftar Siswa' },
            { id: 'validasi-jurnal', icon: 'fa-clipboard-check', text: 'Validasi Jurnal' },
            { id: 'jadwal-monitoring', icon: 'fa-car', text: 'Jadwal Monitoring' }
        ]
    },
    Industri: {
        name: 'HR Lintasarta',
        roleName: 'Pembimbing Industri',
        menus: [
            { id: 'dashboard-dudi', icon: 'fa-chart-pie', text: 'Dashboard DUDI', active: true },
            { id: 'data-siswa-magang', icon: 'fa-users-gear', text: 'Data Siswa Magang' },
            { id: 'rekap-kehadiran', icon: 'fa-calendar-check', text: 'Rekap Kehadiran' },
            { id: 'verifikasi-jurnal', icon: 'fa-file-circle-check', text: 'Verifikasi Jurnal' },
            { id: 'nilai-akhir', icon: 'fa-award', text: 'Input Nilai Akhir' }
        ]
    }
};
