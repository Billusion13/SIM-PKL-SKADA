(function (global) {
    let currentChartInstance = null;
    let currentClockInterval = null;
    let currentRoleKey = null;
    const activeMenuByRole = {};

    function getStoredAuth() {
        try {
            const savedAuth = localStorage.getItem(global.AUTH_STORAGE_KEY || 'pklAuth');
            return savedAuth ? JSON.parse(savedAuth) : null;
        } catch (error) {
            return null;
        }
    }

    function canAccessRole(roleKey) {
        const auth = getStoredAuth();
        return !!auth && auth.role === roleKey;
    }

    function getVisibleMenus(roleKey) {
        const config = global.roleConfig[roleKey];
        if (!config || !Array.isArray(config.menus)) return [];

        const auth = getStoredAuth();
        return config.menus.filter((menu) => {
            if (!menu.access) return true;
            const allowedRoles = Array.isArray(menu.access) ? menu.access : [menu.access];
            return allowedRoles.includes(auth?.role || roleKey);
        });
    }

    function getMenuKey(roleKey, menu) {
        if (menu.id) return menu.id;
        return `${roleKey.toLowerCase()}-${(menu.text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    }

    function getMenuByKey(roleKey, menuKey) {
        const config = global.roleConfig[roleKey];
        if (!config || !Array.isArray(config.menus)) return null;
        return config.menus.find((menu) => getMenuKey(roleKey, menu) === menuKey) || null;
    }

    function getDefaultMenuKey(roleKey) {
        const config = global.roleConfig[roleKey];
        if (!config || !Array.isArray(config.menus)) return '';
        const activeMenu = config.menus.find((menu) => menu.active);
        return activeMenu ? getMenuKey(roleKey, activeMenu) : getMenuKey(roleKey, config.menus[0]);
    }

    function getActiveMenuKey(roleKey) {
        const hashValue = window.location.hash.replace(/^#/, '');
        const [hashRole, hashMenu] = hashValue.split('/');
        if (hashRole && hashRole.toLowerCase() === roleKey.toLowerCase() && hashMenu) {
            return hashMenu;
        }
        return activeMenuByRole[roleKey] || getDefaultMenuKey(roleKey);
    }

    function setActiveMenuKey(roleKey, menuKey) {
        activeMenuByRole[roleKey] = menuKey;
        const nextHash = `#${roleKey.toLowerCase()}/${menuKey}`;
        if (window.location.hash !== nextHash) {
            window.location.hash = nextHash;
        }
    }

    function toggleMobileSidebar() {
        const sidebar = document.querySelector('aside');
        if (!sidebar) return;
        sidebar.classList.toggle('hidden');
    }

    function renderSidebar(roleKey) {
        const config = global.roleConfig[roleKey];
        if (!config) return;

        const navContainer = document.getElementById('sidebar-nav');
        if (!navContainer) return;

        const menus = getVisibleMenus(roleKey);
        const activeMenuKey = getActiveMenuKey(roleKey);
        navContainer.innerHTML = '';

        if (!menus.length) {
            navContainer.innerHTML = '<p class="text-sm text-slate-500">Tidak ada menu yang tersedia untuk role ini.</p>';
            return;
        }

        menus.forEach((menu) => {
            const menuKey = getMenuKey(roleKey, menu);
            const isActive = menuKey === activeMenuKey;
            const activeClass = isActive ? 'active font-bold text-primary bg-blue-50/50' : 'text-slate-600 font-semibold hover:bg-slate-50';
            const iconClass = isActive ? 'text-primary' : 'text-slate-400';
            const html = `
                <a href="#" data-menu-id="${menuKey}" class="sidebar-menu-item flex items-center px-4 py-3 text-sm rounded-xl transition-all ${activeClass}">
                    <i class="fa-solid ${menu.icon} w-8 text-center text-lg ${iconClass}"></i>
                    ${menu.text}
                </a>
            `;
            navContainer.insertAdjacentHTML('beforeend', html);
        });

        navContainer.querySelectorAll('.sidebar-menu-item').forEach((link) => {
            link.addEventListener('click', (event) => {
                event.preventDefault();
                const menuKey = link.getAttribute('data-menu-id');
                if (menuKey) {
                    setActiveMenuKey(roleKey, menuKey);
                    renderSidebar(roleKey);
                    renderMainContent(roleKey);
                }
            });
        });
    }

    function buildFeatureContent(roleKey, menu) {
        const menuKey = getMenuKey(roleKey, menu);
        const title = menu.text || 'Menu';
        const baseDescription = `Navigasi ${title} untuk ${roleKey} sudah aktif. Konten berikut dapat dipakai sebagai halaman kerja yang terhubung ke alur aplikasi.`;
        const contentTemplates = {
            Admin: {
                'master-data-siswa': {
                    description: 'Kelola data siswa, status penempatan, dan informasi akademik dari satu layar terpusat.',
                    bullets: ['Daftar siswa aktif', 'Status penempatan', 'Perbarui data personal']
                },
                'master-data-dudi': {
                    description: 'Pantau mitra industri, lokasi, dan kontak pembimbing yang terhubung ke prakerin.',
                    bullets: ['Daftar DUDI', 'Lokasi penempatan', 'Kontak pembimbing']
                },
                'manajemen-surat': {
                    description: 'Kelola surat pengantar, persetujuan, dan dokumen administrasi prakerin.',
                    bullets: ['Surat pengantar', 'Persetujuan', 'Riwayat dokumen']
                },
                'rekapitulasi-excel': {
                    description: 'Ekspor ringkasan data ke format Excel untuk kebutuhan pelaporan sekolah.',
                    bullets: ['Rekap penempatan', 'Rekap kehadiran', 'Export laporan']
                },
                'settings': {
                    description: 'Kelola pengaturan sistem dan konfigurasi aplikasi melalui panel admin khusus.',
                    bullets: ['Profil sekolah', 'Hak akses pengguna', 'Template surat', 'Pengaturan notifikasi']
                }
            },
            Kajur: {
                'approval-penempatan': {
                    description: 'Tinjau dan proses persetujuan penempatan siswa ke lokasi industri yang diajukan.',
                    bullets: ['Daftar pengajuan', 'Setujui atau tolak', 'Catatan penolakan']
                },
                'monitoring-guru': {
                    description: 'Pantau kinerja guru pembimbing dan aktivitas monitoring yang sedang berjalan.',
                    bullets: ['Daftar guru', 'Jadwal monitoring', 'Status laporan']
                },
                'peta-sebaran': {
                    description: 'Lihat persebaran lokasi siswa dan mitra industri dalam satu visual yang mudah dipantau.',
                    bullets: ['Peta lokasi', 'Konsentrasi DUDI', 'Status penempatan']
                }
            },
            Siswa: {
                'pengajuan-lokasi': {
                    description: 'Ajukan preferensi lokasi magang dan ikuti status proses penempatan secara real time.',
                    bullets: ['Pilih lokasi', 'Unggah dokumen', 'Cek status']
                },
                'absensi-gps': {
                    description: 'Catat absensi harian menggunakan fitur GPS yang sudah terhubung ke alur pengisian presensi.',
                    bullets: ['Absen masuk', 'Absen pulang', 'Validasi lokasi']
                },
                'jurnal-harian': {
                    description: 'Isi jurnal harian dan unggah dokumentasi kegiatan secara langsung dari dashboard.',
                    bullets: ['Rencana kerja', 'Realisasi', 'Lampiran foto']
                },
                'sertifikat': {
                    description: 'Ambil sertifikat magang setelah seluruh tahapan prakerin selesai.',
                    bullets: ['Cek kelengkapan', 'Cetak dokumen', 'Riwayat sertifikat']
                }
            },
            Guru: {
                'daftar-siswa': {
                    description: 'Lihat daftar siswa bimbingan beserta status kegiatan dan penempatan saat ini.',
                    bullets: ['Profil siswa', 'Status penempatan', 'Catatan pembimbing']
                },
                'validasi-jurnal': {
                    description: 'Validasi jurnal siswa yang dikirimkan sebelum disetujui dan dilanjutkan ke tahap berikutnya.',
                    bullets: ['Daftar jurnal', 'Setujui', 'Berikan revisi']
                },
                'jadwal-monitoring': {
                    description: 'Atur dan pantau jadwal kunjungan pembimbing ke lokasi siswa.',
                    bullets: ['Jadwal kunjungan', 'Catatan monitoring', 'Status hasil']
                }
            },
            Industri: {
                'data-siswa-magang': {
                    description: 'Lihat daftar siswa yang ditempatkan di perusahaan Anda beserta progres magang.',
                    bullets: ['Daftar siswa', 'Durasi magang', 'Catatan pembimbing']
                },
                'rekap-kehadiran': {
                    description: 'Pantau rekap kehadiran siswa untuk memastikan aktivitas harian berjalan sesuai jadwal.',
                    bullets: ['Kehadiran hari ini', 'Rekap mingguan', 'Status keterlambatan']
                },
                'verifikasi-jurnal': {
                    description: 'Verifikasi jurnal siswa sebagai bagian dari penilaian kerja selama magang.',
                    bullets: ['Jurnal menunggu', 'Setujui jurnal', 'Catatan revisi']
                },
                'nilai-akhir': {
                    description: 'Masukkan nilai akhir hasil magang siswa berdasarkan capaian kerja dan evaluasi pembimbing.',
                    bullets: ['Form penilaian', 'Nilai akhir', 'Riwayat penilaian']
                }
            }
        };

        const template = contentTemplates[roleKey]?.[menuKey] || { description: baseDescription, bullets: ['Menu aktif', 'Tersedia untuk role ini', 'Siap digunakan'] };
        const actionButton = {
            Siswa: menuKey === 'absensi-gps' ? '<button onclick="simulasikanAbsen(\'Masuk\')" class="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white">Catat Absensi</button>' : menuKey === 'jurnal-harian' ? '<button onclick="handleSubmitJurnal()" class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Kirim Jurnal</button>' : ''
        };

        return `
            <div class="space-y-6">
                <div class="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                    <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div>
                            <p class="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Menu Aktif</p>
                            <h2 class="mt-2 text-2xl font-black text-slate-800">${title}</h2>
                            <p class="mt-3 max-w-2xl text-sm leading-6 text-slate-600">${template.description}</p>
                        </div>
                        <div class="flex gap-3">
                            ${actionButton[roleKey] || '<span class="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">Tersedia</span>'}
                        </div>
                    </div>
                </div>
                <div id="feature-form-area" class="mt-6"></div>
                <div class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                    ${template.bullets.map((bullet) => `
                        <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div class="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-lg text-primary">
                                <i class="fa-solid fa-check"></i>
                            </div>
                            <h3 class="text-base font-bold text-slate-800">${bullet}</h3>
                            <p class="mt-2 text-sm text-slate-600">Fitur ini sudah terhubung ke navigasi role dan siap dipakai sesuai hak akses.</p>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    function renderMainContent(roleKey) {
        const mainContent = document.getElementById('main-content');
        if (!mainContent) return;

        if (!canAccessRole(roleKey)) {
            mainContent.innerHTML = `
                <div class="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center text-rose-700 shadow-sm">
                    <i class="fa-solid fa-ban text-2xl mb-3"></i>
                    <h3 class="text-lg font-bold">403 Access Denied</h3>
                    <p class="mt-2 text-sm">Anda tidak memiliki hak akses untuk melihat halaman ini.</p>
                </div>
            `;
            return;
        }

        const activeMenuKey = getActiveMenuKey(roleKey);
        const activeMenu = getMenuByKey(roleKey, activeMenuKey) || getMenuByKey(roleKey, getDefaultMenuKey(roleKey));

        if (!activeMenu) {
            mainContent.innerHTML = '<div class="mt-20 text-center text-slate-500">Menu tidak tersedia.</div>';
            return;
        }

        const headerTitle = document.getElementById('header-title');
        if (headerTitle) {
            headerTitle.innerText = activeMenu.text;
        }

        function injectHtml(container, html) {
            const temp = document.createElement('div');
            temp.innerHTML = html;
            const scripts = Array.from(temp.querySelectorAll('script'));
            scripts.forEach((script) => script.parentNode.removeChild(script));
            container.innerHTML = '';
            Array.from(temp.childNodes).forEach((node) => container.appendChild(node));
            scripts.forEach((oldScript) => {
                const newScript = document.createElement('script');
                if (oldScript.src) {
                    newScript.src = oldScript.src;
                    newScript.async = false;
                }
                if (oldScript.type) {
                    newScript.type = oldScript.type;
                }
                if (oldScript.textContent) {
                    newScript.textContent = oldScript.textContent;
                }
                container.appendChild(newScript);
            });
        }

     const isDashboardMenu = ['dashboard', 'dashboard-overview', 'dashboard-siswa', 'dashboard-guru', 'dashboard-dudi'].includes(activeMenuKey);
     if (isDashboardMenu) {
         mainContent.innerHTML = `
             <div class="flex min-h-[320px] items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-500 shadow-sm">
                 <div class="text-center">
                     <i class="fa-solid fa-spinner fa-spin text-2xl mb-3"></i>
                     <p class="font-medium">Memuat tampilan ${roleKey}...</p>
                 </div>
             </div>
         `;

         const roleFolder = roleKey.toLowerCase();
         const filePath = `views/roles/${roleFolder}/index.html`;

         fetch(filePath)
             .then((response) => {
                 if (!response.ok) {
                     throw new Error('Template tidak ditemukan');
                 }
                 return response.text();
             })
             .then((html) => {
                 injectHtml(mainContent, html);

                 if (roleKey === 'Siswa') {
                     initClockRealtime();
                 } else if (currentClockInterval) {
                     clearInterval(currentClockInterval);
                     currentClockInterval = null;
                 }

                 if (global.renderRoleDashboard) {
                     requestAnimationFrame(() => global.renderRoleDashboard(roleKey));
                 }
             })
             .catch(() => {
                 mainContent.innerHTML = `<div class="mt-20 text-center text-slate-500">Template untuk role ${roleKey} belum tersedia.</div>`;
             });
         return;
     }

     // Load form pages for non-dashboard menus
     const roleFolder = roleKey.toLowerCase();
     const formFilePath = `views/roles/${roleFolder}/${activeMenuKey}.html`;
     
     fetch(formFilePath)
         .then((response) => {
             if (!response.ok) {
                 throw new Error('Form tidak ditemukan');
             }
             return response.text();
         })
         .then((html) => {
             injectHtml(mainContent, html);
         })
         .catch(() => {
             // Fallback to buildFeatureContent if form not found
            mainContent.innerHTML = buildFeatureContent(roleKey, activeMenu);

            // If a forms module is available, render the CRUD form/table for this menu
            if (global.renderFormForMenu) {
                try {
                    const formArea = document.getElementById('feature-form-area');
                    global.renderFormForMenu(roleKey, activeMenu, formArea);
                } catch (e) {
                    console.warn('renderFormForMenu failed', e);
                }
            }
         });
    }

    function initAdminChart(chartData) {
        const canvasElement = document.getElementById('adminChart');
        if (!canvasElement) return;

        if (currentChartInstance) {
            currentChartInstance.destroy();
        }

        const labels = Array.isArray(chartData?.labels) && chartData.labels.length ? chartData.labels : ['TKJ', 'RPL', 'Multimedia', 'Akuntansi', 'Pemasaran', 'Perhotelan'];
        const datasets = Array.isArray(chartData?.datasets) && chartData.datasets.length ? chartData.datasets : [
            { label: 'Sudah Ditempatkan', data: [0, 0, 0, 0, 0, 0], backgroundColor: '#2563eb' },
            { label: 'Belum Penempatan', data: [0, 0, 0, 0, 0, 0], backgroundColor: '#cbd5e1' }
        ];

        currentChartInstance = new Chart(canvasElement, {
            type: 'bar',
            data: {
                labels,
                datasets: datasets.map((dataset) => ({
                    label: dataset.label || '',
                    data: dataset.data || [],
                    backgroundColor: dataset.backgroundColor || '#2563eb',
                    borderRadius: 6,
                    barPercentage: 0.6
                }))
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { font: { family: 'Inter', weight: 'bold' } } }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { borderDash: [4, 4], color: '#f1f5f9' },
                        border: { display: false }
                    },
                    x: { grid: { display: false }, border: { display: false } }
                },
                interaction: { mode: 'index', intersect: false }
            }
        });
    }

    function initClockRealtime() {
        const clockEl = document.getElementById('clock-display');
        if (!clockEl) return;

        if (currentClockInterval) {
            clearInterval(currentClockInterval);
        }

        currentClockInterval = setInterval(() => {
            const now = new Date();
            clockEl.innerText = now.toLocaleTimeString('id-ID', { hour12: false });
        }, 1000);
    }

    function switchRole(roleKey) {
        const config = global.roleConfig[roleKey];
        if (!config) return;

        currentRoleKey = roleKey;
        if (!canAccessRole(roleKey)) {
            if (global.showLoginScreen) {
                global.showLoginScreen();
            }
            return;
        }

        const auth = getStoredAuth();
        document.getElementById('user-role-text').innerText = config.roleName;
        document.getElementById('user-name').innerText = auth?.name || config.name;
        document.getElementById('user-initial').innerText = roleKey.charAt(0);

        if (currentClockInterval) {
            clearInterval(currentClockInterval);
            currentClockInterval = null;
        }

        const pathMenuKey = window.location.hash.replace(/^#/, '').split('/')[1];
        if (pathMenuKey && getMenuByKey(roleKey, pathMenuKey)) {
            activeMenuByRole[roleKey] = pathMenuKey;
        } else {
            activeMenuByRole[roleKey] = getDefaultMenuKey(roleKey);
        }

        renderSidebar(roleKey);
        renderMainContent(roleKey);

        if (window.innerWidth < 768) {
            const sidebar = document.querySelector('aside');
            if (sidebar) sidebar.classList.add('hidden');
        }
    }

    window.addEventListener('hashchange', () => {
        if (currentRoleKey) {
            const [hashRole, hashMenu] = window.location.hash.replace(/^#/, '').split('/');
            if (hashRole && hashRole.toLowerCase() === currentRoleKey.toLowerCase() && hashMenu) {
                activeMenuByRole[currentRoleKey] = hashMenu;
                renderSidebar(currentRoleKey);
                renderMainContent(currentRoleKey);
            }
        }
    });

    global.toggleMobileSidebar = toggleMobileSidebar;
    global.switchRole = switchRole;
    global.initAdminChart = initAdminChart;
    global.initClockRealtime = initClockRealtime;
    global.canAccessRole = canAccessRole;
    global.getVisibleMenus = getVisibleMenus;
})(window);
