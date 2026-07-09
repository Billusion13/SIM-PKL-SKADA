(function (global) {
    function friendlyLabel(field) {
        return String(field || '').replace(/_/g, ' ').replace(/\b(id)\b/gi, '').replace(/\s+/g, ' ').trim();
    }

    function isValidDate(value) {
        if (!value) return false;
        // Accept YYYY-MM-DD or YYYY-MM-DD HH:MM:SS
        return /^\d{4}-\d{2}-\d{2}(?:\s+\d{2}:\d{2}:\d{2})?$/.test(String(value).trim());
    }

    function isValidPhone(value) {
        if (!value) return false;
        // allow digits, spaces, +, -, parentheses; length 7-20
        const s = String(value).trim();
        return /^[+()0-9\s\-]{7,20}$/.test(s);
    }

    function isValidCoordinate(value) {
        if (!value) return false;
        return /^-?\d+(?:\.\d+)?,\s*-?\d+(?:\.\d+)?$/.test(String(value).trim());
    }

    function isNumericFieldName(field) {
        const f = String(field).toLowerCase();
        return /(nip|nis|kuota|nilai|id|jumlah|total)/.test(f);
    }

    function inputHtmlForField(key, val, fieldOptions = {}) {
        const lk = String(key).toLowerCase();
        const rawValue = val !== undefined && val !== null ? val : '';
        let value = rawValue;

        if (rawValue instanceof Date) {
            value = rawValue.toISOString();
        } else {
            value = String(rawValue);
        }

        const customOptions = fieldOptions[key] || [];

        if (lk.indexOf('tanggal') !== -1) {
            const dateValue = new Date(value);
            const dateVal = !isNaN(dateValue.getTime()) ? dateValue.toISOString().slice(0, 10) : '';
            return `<input id="field-${key}" data-field="${key}" aria-label="${friendlyLabel(key)}" type="date" placeholder="YYYY-MM-DD" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" value="${dateVal}">`;
        }
        if (lk === 'last_login') {
            const dateValue = new Date(value);
            const dateTimeLocal = !isNaN(dateValue.getTime()) ? dateValue.toISOString().slice(0, 16) : '';
            return `<input id="field-${key}" data-field="${key}" aria-label="${friendlyLabel(key)}" type="datetime-local" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" value="${dateTimeLocal}">`;
        }
        if (lk.indexOf('no_hp') !== -1 || lk.indexOf('phone') !== -1) {
            return `<input id="field-${key}" data-field="${key}" aria-label="${friendlyLabel(key)}" type="tel" placeholder="0812xxxx" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" value="${value}">`;
        }
        if (lk.indexOf('koordinat') !== -1) {
            return `<input id="field-${key}" data-field="${key}" aria-label="${friendlyLabel(key)}" type="text" placeholder="-7.55611, 110.83167" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" value="${value}">`;
        }
        if (lk === 'password') {
            return `<input id="field-${key}" data-field="${key}" aria-label="${friendlyLabel(key)}" type="password" placeholder="Masukkan ${friendlyLabel(key)}" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" value="${value}">`;
        }
        if (customOptions.length) {
            return `
                <select id="field-${key}" data-field="${key}" aria-label="${friendlyLabel(key)}" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                    <option value="">-- Pilih ${friendlyLabel(key)} --</option>
                    ${customOptions.map((o) => `<option value="${o.value}" ${o.value === value ? 'selected' : ''}>${o.label}</option>`).join('')}
                </select>
            `;
        }
        if (isNumericFieldName(key)) {
            return `<input id="field-${key}" data-field="${key}" aria-label="${friendlyLabel(key)}" type="number" placeholder="0" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" value="${value}">`;
        }
        if (lk.indexOf('foto') !== -1) {
            return `<input id="field-${key}" data-field="${key}" aria-label="${friendlyLabel(key)}" type="url" placeholder="https://example.com/foto.jpg" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" value="${value}">`;
        }
        if (lk === 'jurusan') {
            const options = ['TKJ', 'RPL', 'Multimedia', 'Akuntansi', 'Pemasaran', 'Perhotelan'];
            return `
                <select id="field-${key}" data-field="${key}" aria-label="${friendlyLabel(key)}" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                    <option value="">-- Pilih ${friendlyLabel(key)} --</option>
                    ${options.map((o) => `<option value="${o}" ${o === value ? 'selected' : ''}>${o}</option>`).join('')}
                </select>
            `;
        }
        if (lk === 'kelas') {
            const options = ['X', 'XI', 'XII'];
            return `
                <select id="field-${key}" data-field="${key}" aria-label="${friendlyLabel(key)}" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                    <option value="">-- Pilih ${friendlyLabel(key)} --</option>
                    ${options.map((o) => `<option value="${o}" ${o === value ? 'selected' : ''}>${o}</option>`).join('')}
                </select>
            `;
        }
        return `<input id="field-${key}" data-field="${key}" aria-label="${friendlyLabel(key)}" type="text" placeholder="Masukkan ${friendlyLabel(key)}" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" value="${value}">`;
    }

    function mapMenuToSheet(menuKey) {
        const map = {
            'master-data-siswa': 'Siswa',
            'master-data-dudi': 'DUDI',
            'manajemen-surat': 'Users',
            'rekapitulasi-excel': 'Penempatan',
            'approval-penempatan': 'Penempatan',
            'monitoring-guru': 'Guru',
            'peta-sebaran': 'DUDI',
            'pengajuan-lokasi': 'Penempatan',
            'absensi-gps': 'Absensi',
            'jurnal-harian': 'Jurnal',
            'sertifikat': 'Nilai',
            'daftar-siswa': 'Siswa',
            'validasi-jurnal': 'Jurnal',
            'jadwal-monitoring': 'Penempatan',
            'data-siswa-magang': 'Siswa',
            'rekap-kehadiran': 'Absensi',
            'verifikasi-jurnal': 'Jurnal',
            'nilai-akhir': 'Nilai',
            'profil-sekolah': 'SystemConfig',
            'tahun-ajaran': 'SystemConfig',
            'konfigurasi-prakerin': 'SystemConfig',
            'pengaturan-notifikasi': 'SystemConfig',
            'jurusan': 'Jurusan',
            'kelas': 'Kelas',
            'role-hak-akses': 'Roles',
            'pengguna': 'Users',
            'template-surat': 'TemplateSurat',
            'log-aktivitas': 'LogAktivitas',
            'dashboard': null,
            'dashboard-overview': null,
            'dashboard-siswa': null,
            'dashboard-guru': null,
            'dashboard-dudi': null
        };
        return map[menuKey] || null;
    }

    function getConfigCategoryByMenu(menuKey) {
        const configMap = {
            'profil-sekolah': 'Profil Sekolah',
            'tahun-ajaran': 'Tahun Ajaran',
            'konfigurasi-prakerin': 'Konfigurasi Prakerin',
            'pengaturan-notifikasi': 'Pengaturan Notifikasi'
        };
        return configMap[menuKey] || null;
    }

    function renderSystemConfigForm(container, menuKey) {
        const category = getConfigCategoryByMenu(menuKey);
        const title = category ? category : 'Konfigurasi Sistem';
        const wrapper = document.createElement('div');
        wrapper.className = 'space-y-6';
        wrapper.innerHTML = `
            <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 class="text-xl font-bold text-slate-800">${title}</h3>
                <p class="mt-2 text-sm leading-6 text-slate-600">Kelola konfigurasi sistem untuk kategori <strong>${category || 'semua'}</strong>. Gunakan fitur ini untuk memperbarui parameter yang terkait dengan operasi aplikasi.</p>
            </div>
            <div id="system-config-table-area"></div>
        `;
        container.innerHTML = '';
        container.appendChild(wrapper);

        const tableArea = wrapper.querySelector('#system-config-table-area');

        MockDataService.getAll('SystemConfig')
            .then((resp) => {
                const headers = resp.data?.rows?.length ? Object.keys(resp.data.rows[0]) : [];
                const rows = resp.data?.rows || [];
                const filteredRows = category ? rows.filter((row) => String(row.category || '').trim() === category) : rows;
                const options = {
                    hideColumns: category ? ['config_id', 'category'] : ['config_id'],
                    hiddenFields: category ? ['config_id', 'category'] : ['config_id'],
                    forceValues: category ? { category: category } : {}
                };
                renderTable(tableArea, 'SystemConfig', headers, filteredRows, options);
            })
            .catch((err) => {
                tableArea.innerHTML = '<div class="text-red-600">Gagal memuat konfigurasi: ' + (err.message || err) + '</div>';
            });
    }

    function renderTable(container, sheetName, headers, rows, options = {}) {
        container.innerHTML = '';
        const wrapper = document.createElement('div');
        wrapper.className = 'space-y-4';

        const visibleHeaders = headers.filter((h) => !Array.isArray(options.hideColumns) || !options.hideColumns.includes(h));
        const showActions = options.readOnly !== true;

        const topBar = document.createElement('div');
        topBar.className = 'flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center';
        topBar.innerHTML = `
            <div class="text-sm text-slate-600">Data: <strong>${sheetName}</strong>${options.readOnly ? ' <span class="text-xs text-slate-500">(Hanya baca)</span>' : ''}</div>
            <div class="flex gap-2">
                ${showActions ? '<button id="btn-add-row" class="rounded-lg bg-primary text-white px-4 py-2 text-sm font-semibold">Tambah</button>' : ''}
            </div>
        `;
        wrapper.appendChild(topBar);

        const table = document.createElement('div');
        table.className = 'overflow-x-auto bg-white border rounded-2xl p-4 shadow-sm';

        const thead = `<div class="grid grid-cols-12 gap-2 font-semibold text-xs text-slate-500 pb-2 border-b mb-2">
            ${visibleHeaders.map((h) => `<div class="col-span-2">${friendlyLabel(h)}</div>`).join('')}
            <div class="col-span-2">${showActions ? 'Aksi' : ''}</div>
        </div>`;
        table.innerHTML = thead;

        const body = document.createElement('div');
        body.className = 'space-y-2';

        rows.forEach((r) => {
            const rowDiv = document.createElement('div');
            rowDiv.className = 'grid grid-cols-12 gap-2 items-center text-sm';
            visibleHeaders.forEach((h) => {
                const val = r[h] !== undefined && r[h] !== null ? String(r[h]) : '';
                const cell = document.createElement('div');
                cell.className = 'col-span-2 text-slate-700 truncate';
                cell.innerText = val;
                rowDiv.appendChild(cell);
            });
            const actions = document.createElement('div');
            actions.className = 'col-span-2 flex gap-2 justify-end';
            if (showActions) {
                const editBtn = document.createElement('button');
                editBtn.className = 'px-3 py-1 rounded bg-amber-50 text-amber-700 text-sm font-semibold';
                editBtn.innerHTML = '<i class="fa-solid fa-pen-to-square mr-1"></i>Edit';
                editBtn.addEventListener('click', () => openForm('edit', sheetName, headers, r, options));

                const delBtn = document.createElement('button');
                delBtn.className = 'px-3 py-1 rounded bg-red-50 text-red-700 text-sm font-semibold';
                delBtn.innerHTML = '<i class="fa-solid fa-trash mr-1"></i>Hapus';
                delBtn.addEventListener('click', () => confirmDelete(sheetName, headers, r));

                actions.appendChild(editBtn);
                actions.appendChild(delBtn);
            }
            rowDiv.appendChild(actions);
            body.appendChild(rowDiv);
        });

        table.appendChild(body);
        wrapper.appendChild(table);
        container.appendChild(wrapper);

        if (showActions) {
            const addBtn = document.getElementById('btn-add-row');
            if (addBtn) {
                addBtn.addEventListener('click', () => openForm('add', sheetName, headers, null, options));
            }
        }
    }

    function confirmDelete(sheetName, headers, row) {
        const idField = headers.find((h) => String(h).toLowerCase().indexOf('_id') !== -1) || headers[0];
        Swal.fire({
            title: 'Hapus data? ',
            text: `Menghapus baris dengan ${friendlyLabel(idField)} = ${row[idField]}`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#2563eb',
            confirmButtonText: 'Hapus'
        }).then((res) => {
            if (res.isConfirmed) {
                MockDataService.delete(sheetName, row[idField])
                    .then((resp) => {
                        if (resp && resp.status === 'success') {
                            Swal.fire('Terhapus', 'Data berhasil dihapus.', 'success').then(() => location.reload());
                        } else {
                            Swal.fire('Gagal', resp.message || 'Tidak dapat menghapus data', 'error');
                        }
                    })
                    .catch((err) => Swal.fire('Error', err.message || err, 'error'));
            }
        });
    }

    function openForm(mode, sheetName, headers, row, options = {}) {
        const isEdit = mode === 'edit';
        const hiddenFields = Array.isArray(options.hiddenFields) ? options.hiddenFields : [];
        const forceValues = options.forceValues || {};
        const idField = headers.find((h) => String(h).toLowerCase().indexOf('_id') !== -1) || headers[0];
        const formHtml = document.createElement('div');
        formHtml.className = 'space-y-3';

        headers.forEach((h) => {
            const key = h;
            const forcedValue = forceValues[key];
            const val = forcedValue !== undefined ? forcedValue : row && row[key] !== undefined ? row[key] : '';
            const isHidden = hiddenFields.includes(key);

            // skip id input for add
            if (!isEdit && String(key).toLowerCase().indexOf('_id') !== -1) return;

            const wrapper = document.createElement('div');
            if (isHidden) {
                wrapper.innerHTML = `<input type="hidden" id="field-${key}" data-field="${key}" value="${String(val || '')}">`;
            } else {
                wrapper.innerHTML = `
                    <label class="block text-sm font-bold text-slate-700 mb-1">${friendlyLabel(key)}</label>
                    ${inputHtmlForField(key, val)}
                `;
            }
            formHtml.appendChild(wrapper);
        });

        Swal.fire({
            title: isEdit ? 'Ubah Data' : 'Tambah Data',
            html: formHtml,
            showCancelButton: true,
            confirmButtonText: isEdit ? 'Simpan Perubahan' : 'Simpan',
            preConfirm: () => {
                const inputs = formHtml.querySelectorAll('[data-field]');
                const payload = {};
                inputs.forEach((inp) => {
                    const f = inp.getAttribute('data-field');
                    payload[f] = inp.value;
                });
                // include id for edit operations
                if (isEdit) payload[idField] = row[idField];

                // detailed validation per field type
                for (let k in payload) {
                    const v = payload[k];
                    const lk = String(k).toLowerCase();

                    if (lk.indexOf('_id') !== -1) continue;
                    if (lk === 'last_login') continue; // optional datetime

                    // required by default except foto_url and catatan
                    if (lk === 'foto_url' || lk.indexOf('catatan') !== -1) continue;

                    if (!String(v || '').trim()) {
                        Swal.showValidationMessage('Field "' + friendlyLabel(k) + '" wajib diisi.');
                        return false;
                    }

                    // specific validators
                    if (lk.indexOf('tanggal') !== -1) {
                        if (!isValidDate(v)) {
                            Swal.showValidationMessage('Field "' + friendlyLabel(k) + '" harus dalam format YYYY-MM-DD atau YYYY-MM-DD HH:MM:SS.');
                            return false;
                        }
                    }
                    if (lk.indexOf('no_hp') !== -1 || lk.indexOf('phone') !== -1) {
                        if (!isValidPhone(v)) {
                            Swal.showValidationMessage('Field "' + friendlyLabel(k) + '" harus berupa nomor telepon yang valid.');
                            return false;
                        }
                    }
                    if (lk.indexOf('koordinat') !== -1) {
                        if (!isValidCoordinate(v)) {
                            Swal.showValidationMessage('Field "' + friendlyLabel(k) + '" harus berupa koordinat "lat, lng".');
                            return false;
                        }
                    }
                    if (isNumericFieldName(k)) {
                        if (v !== '' && isNaN(Number(v))) {
                            Swal.showValidationMessage('Field "' + friendlyLabel(k) + '" harus berupa angka.');
                            return false;
                        }
                    }
                }

                return payload;
            }
        }).then((result) => {
            if (result.isConfirmed && result.value) {
                const payload = result.value;
                if (isEdit) {
                    MockDataService.update(sheetName, payload[idField], payload)
                        .then((resp) => {
                            if (resp && resp.status === 'success') {
                                Swal.fire('Sukses', 'Data berhasil diubah.', 'success').then(() => location.reload());
                            } else {
                                Swal.fire('Gagal', resp.message || 'Tidak dapat menyimpan perubahan', 'error');
                            }
                        })
                        .catch((err) => Swal.fire('Error', err.message || err, 'error'));
                } else {
                    MockDataService.insert(sheetName, payload)
                        .then((resp) => {
                            if (resp && resp.status === 'success') {
                                Swal.fire('Sukses', 'Data berhasil ditambahkan.', 'success').then(() => location.reload());
                            } else {
                                Swal.fire('Gagal', resp.message || 'Tidak dapat menambah data', 'error');
                            }
                        })
                        .catch((err) => Swal.fire('Error', err.message || err, 'error'));
                }
            }
        });
    }

    function renderFormForMenu(roleKey, menuObj, container) {
        if (!container) return;
        const menuKey = menuObj && (menuObj.id || menuObj.text) ? (menuObj.id || (menuObj.text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-')) : '';
        // Special: settings dashboard
        if (menuKey === 'settings' || menuKey === 'setting') {
            renderSettings(container);
            return;
        }

        const sheetName = mapMenuToSheet(menuKey);
        if (!sheetName) {
            container.innerHTML = '<div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm text-slate-600">Menu ini tidak memiliki form CRUD terhubung atau merupakan dashboard.</div>';
            return;
        }

        if (sheetName === 'SystemConfig' && ['profil-sekolah', 'tahun-ajaran', 'konfigurasi-prakerin', 'pengaturan-notifikasi'].includes(menuKey)) {
            renderSystemConfigForm(container, menuKey);
            return;
        }

        container.innerHTML = '<div class="p-6 text-slate-500">Memuat data ' + sheetName + '...</div>';
        MockDataService.getAll(sheetName)
            .then((resp) => {
                const rows = resp.data?.rows || [];
                const headers = rows.length ? Object.keys(rows[0]) : [];
                if (sheetName === 'Siswa') {
                    renderSiswaForm(container, headers, rows);
                } else {
                    renderTable(container, sheetName, headers, rows);
                }
            })
            .catch((err) => {
                container.innerHTML = '<div class="text-red-600">Gagal memuat data: ' + (err.message || err) + '</div>';
            });
    }

    function renderSettings(container) {
        container.innerHTML = '';
        const cards = [
            { id: 'profil-sekolah', label: 'Profil Sekolah', icon: 'fa-school', map: 'profil-sekolah' },
            { id: 'tahun-ajaran', label: 'Tahun Ajaran', icon: 'fa-calendar-alt', map: 'tahun-ajaran' },
            { id: 'jurusan', label: 'Jurusan', icon: 'fa-layer-group', map: 'jurusan' },
            { id: 'kelas', label: 'Kelas', icon: 'fa-chalkboard', map: 'kelas' },
            { id: 'role-hak-akses', label: 'Role & Hak Akses', icon: 'fa-user-shield', map: 'role-hak-akses' },
            { id: 'pengguna', label: 'Pengguna (User Management)', icon: 'fa-users-cog', map: 'pengguna' },
            { id: 'template-surat', label: 'Template Surat', icon: 'fa-file-signature', map: 'template-surat' },
            { id: 'konfigurasi-prakerin', label: 'Konfigurasi Prakerin', icon: 'fa-sliders-h', map: 'konfigurasi-prakerin' },
            { id: 'pengaturan-notifikasi', label: 'Pengaturan Notifikasi', icon: 'fa-bell', map: 'pengaturan-notifikasi' },
            { id: 'backup-restore', label: 'Backup & Restore', icon: 'fa-database', map: null },
            { id: 'integrasi-google', label: 'Integrasi Data', icon: 'fa-file-chart-column', map: null },
            { id: 'log-aktivitas', label: 'Log Aktivitas Sistem', icon: 'fa-list', map: 'log-aktivitas' }
        ];

        const grid = document.createElement('div');
        grid.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4';

        cards.forEach((c) => {
            const card = document.createElement('div');
            card.className = 'rounded-2xl border p-4 bg-white shadow-sm flex items-start gap-4 cursor-pointer hover:shadow-md transition';
            card.innerHTML = `
                <div class="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center text-xl"><i class="fa-solid ${c.icon}"></i></div>
                <div class="flex-1">
                    <div class="font-bold text-slate-800">${c.label}</div>
                    <div class="text-xs text-slate-500 mt-1">${c.map ? 'Kelola ' + c.label : 'Belum terhubung ke spreadsheet. Klik untuk melihat TODO.'}</div>
                </div>
            `;
            card.addEventListener('click', () => {
                if (c.map) {
                    // route to existing form mapped by menu id
                    renderFormForMenu('Admin', { id: c.map, text: c.label }, container);
                } else {
                    Swal.fire({
                        title: c.label,
                        html: `<p>Fitur ini belum memiliki definisi tabel pada spreadsheet.</p><p class="mt-2 text-sm text-slate-500">TODO: Definisikan sheet dan kolom yang dibutuhkan untuk <strong>${c.label}</strong>. Jangan ubah struktur database yang sudah ada tanpa persetujuan.</p>`,
                        icon: 'info',
                        confirmButtonText: 'Tutup'
                    });
                }
            });
            grid.appendChild(card);
        });

        container.appendChild(grid);
    }

    // Custom Master Data Siswa form + table
    function renderSiswaForm(container, headers, rows) {
        container.innerHTML = '';
        const wrapper = document.createElement('div');
        wrapper.className = 'grid grid-cols-1 lg:grid-cols-3 gap-6';

        // Form column
        const formCol = document.createElement('div');
        formCol.className = 'lg:col-span-1 bg-white rounded-2xl p-6 shadow-sm border border-slate-100';
        formCol.innerHTML = `
            <h3 class="text-lg font-bold text-slate-800 mb-4">Form Master Data Siswa</h3>
            <div id="siswa-form" class="space-y-3"></div>
            <div class="mt-4 flex gap-2">
                <button id="siswa-save" class="bg-primary text-white px-4 py-2 rounded-lg font-semibold">Simpan</button>
                <button id="siswa-update" class="bg-amber-500 text-white px-4 py-2 rounded-lg font-semibold hidden">Ubah</button>
                <button id="siswa-cancel" class="bg-slate-100 px-4 py-2 rounded-lg">Batal</button>
            </div>
        `;

        // Table column
        const tableCol = document.createElement('div');
        tableCol.className = 'lg:col-span-2';
        tableCol.innerHTML = `<div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <div class="flex justify-between items-center mb-3">
                <h4 class="font-bold text-slate-800">Daftar Siswa</h4>
                <div><button id="siswa-refresh" class="px-3 py-1 rounded bg-primary text-white text-sm">Refresh</button></div>
            </div>
            <div id="siswa-table-area"></div>
        </div>`;

        wrapper.appendChild(formCol);
        wrapper.appendChild(tableCol);
        container.appendChild(wrapper);

        // Build form fields based on headers (use same names)
        const formArea = document.getElementById('siswa-form');
        formArea.innerHTML = '';
        const fieldOrder = headers.slice(); // keep spreadsheet order
        fieldOrder.forEach((h) => {
            const key = h;
            const label = friendlyLabel(key);
            const isId = String(key).toLowerCase().indexOf('_id') !== -1;
            const inputHtml = inputHtmlForField(key, '');
            const wrapperField = document.createElement('div');
            wrapperField.innerHTML = `
                 <label for="field-${key}" class="block text-sm font-bold text-slate-700 mb-1">${label}</label>
                 ${isId ? `<input id="field-${key}" data-field="${key}" readonly aria-readonly="true" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-slate-50" value="">` : inputHtml}
            `;
            formArea.appendChild(wrapperField);
        });

        // Helper to populate form
        function populateForm(row) {
            fieldOrder.forEach((k) => {
                const el = document.querySelector(`[data-field="${k}"]`) || document.getElementById('field-' + k);
                if (!el) return;
                el.value = row[k] !== undefined && row[k] !== null ? row[k] : '';
                if (String(k).toLowerCase().indexOf('_id') !== -1) el.readOnly = true;
            });
            document.getElementById('siswa-save').classList.add('hidden');
            document.getElementById('siswa-update').classList.remove('hidden');
        }

        function clearForm() {
            fieldOrder.forEach((k) => {
                const el = document.querySelector(`[data-field="${k}"]`) || document.getElementById('field-' + k);
                if (!el) return;
                el.value = '';
                if (String(k).toLowerCase().indexOf('_id') !== -1) el.readOnly = false;
            });
            document.getElementById('siswa-save').classList.remove('hidden');
            document.getElementById('siswa-update').classList.add('hidden');
        }

        // render table list
        function renderSiswaTable(dataRows) {
            const area = document.getElementById('siswa-table-area');
            area.innerHTML = '';
            const table = document.createElement('div');
            table.className = 'overflow-auto';
            const headerRow = document.createElement('div');
            headerRow.className = 'grid grid-cols-6 gap-2 font-semibold text-sm text-slate-500 pb-2 border-b mb-2';
            headerRow.innerHTML = `
                <div>NRP/NIS</div>
                <div>Nama</div>
                <div>Jurusan</div>
                <div>Kelas</div>
                <div>No HP</div>
                <div class="text-right">Aksi</div>
            `;
            table.appendChild(headerRow);

            dataRows.forEach((r) => {
                const rowDiv = document.createElement('div');
                rowDiv.className = 'grid grid-cols-6 gap-2 items-center text-sm py-2 border-b';
                const nis = r['nis'] || '';
                const nama = r['nama'] || '';
                const jurusan = r['jurusan'] || '';
                const kelas = r['kelas'] || '';
                const nohp = r['no_hp'] || '';
                rowDiv.innerHTML = `
                    <div class="truncate">${nis}</div>
                    <div class="truncate">${nama}</div>
                    <div class="truncate">${jurusan}</div>
                    <div class="truncate">${kelas}</div>
                    <div class="truncate">${nohp}</div>
                    <div class="text-right flex justify-end gap-2">
                        <button class="px-3 py-1 rounded bg-amber-50 text-amber-700 text-sm btn-siswa-edit">Edit</button>
                        <button class="px-3 py-1 rounded bg-red-50 text-red-700 text-sm btn-siswa-delete">Hapus</button>
                    </div>
                `;
                // attach handlers
                rowDiv.querySelector('.btn-siswa-edit').addEventListener('click', () => populateForm(r));
                rowDiv.querySelector('.btn-siswa-delete').addEventListener('click', () => {
                    const idField = headers.find((h) => String(h).toLowerCase().indexOf('_id') !== -1) || headers[0];
                    Swal.fire({
                        title: 'Hapus siswa? ',
                        text: `Menghapus siswa ${r['nama'] || ''} (${r['nis'] || ''})`,
                        icon: 'warning',
                        showCancelButton: true,
                        confirmButtonColor: '#dc2626',
                        cancelButtonColor: '#2563eb',
                        confirmButtonText: 'Hapus'
                    }).then((res) => {
                        if (res.isConfirmed) {
                            MockDataService.delete('Siswa', r[idField])
                                .then((resp) => {
                                    if (resp && resp.status === 'success') {
                                        Swal.fire('Terhapus', 'Data siswa dihapus.', 'success');
                                        loadData();
                                    } else {
                                        Swal.fire('Gagal', resp.message || 'Tidak dapat menghapus data', 'error');
                                    }
                                })
                                .catch((err) => Swal.fire('Error', err.message || err, 'error'));
                        }
                    });
                });

                table.appendChild(rowDiv);
            });

            area.appendChild(table);
        }

        // load data
        function loadData() {
            document.getElementById('siswa-table-area').innerHTML = '<div class="p-4 text-slate-500">Memuat daftar siswa...</div>';
            MockDataService.getAll('Siswa')
                .then((resp) => {
                    const rows = resp.data?.rows || [];
                    renderSiswaTable(rows);
                })
                .catch(() => {
                    document.getElementById('siswa-table-area').innerHTML = '<div class="text-red-600">Gagal memuat data</div>';
                });
        }

        // save handler
        document.getElementById('siswa-save').addEventListener('click', () => {
            const payload = {};
            let hasError = false;
            fieldOrder.forEach((k) => {
                const el = document.querySelector(`[data-field="${k}"]`) || document.getElementById('field-' + k);
                if (!el) return;
                payload[k] = el.value;
                // validations (reuse existing checks)
                const lk = String(k).toLowerCase();
                if (lk.indexOf('_id') !== -1) return;
                if (lk === 'foto_url' || lk.indexOf('catatan') !== -1) return;
                if (!String(payload[k] || '').trim()) {
                    hasError = true; Swal.fire('Perhatian', friendlyLabel(k) + ' wajib diisi.', 'warning');
                }
                if (lk.indexOf('no_hp') !== -1 && payload[k] && !isValidPhone(payload[k])) { hasError = true; Swal.fire('Perhatian', 'Nomor telepon tidak valid.', 'warning'); }
                if (lk.indexOf('koordinat') !== -1 && payload[k] && !isValidCoordinate(payload[k])) { hasError = true; Swal.fire('Perhatian', 'Koordinat tidak valid.', 'warning'); }
            });
            if (hasError) return;
            // remove id if present
            const idField = fieldOrder.find((f) => String(f).toLowerCase().indexOf('_id') !== -1);
            if (idField) delete payload[idField];
            MockDataService.insert('Siswa', payload)
                .then((resp) => {
                    if (resp && resp.status === 'success') {
                        Swal.fire('Sukses', 'Data siswa ditambahkan.', 'success');
                        clearForm(); loadData();
                    } else {
                        Swal.fire('Gagal', resp.message || 'Tidak dapat menambah data', 'error');
                    }
                })
                .catch((err) => Swal.fire('Error', err.message || err, 'error'));
        });

        // update handler
        document.getElementById('siswa-update').addEventListener('click', () => {
            const payload = {};
            let hasError = false;
            fieldOrder.forEach((k) => {
                const el = document.querySelector(`[data-field="${k}"]`) || document.getElementById('field-' + k);
                if (!el) return;
                payload[k] = el.value;
                const lk = String(k).toLowerCase();
                if (lk.indexOf('_id') !== -1) return;
                if (lk === 'foto_url' || lk.indexOf('catatan') !== -1) return;
                if (!String(payload[k] || '').trim()) { hasError = true; Swal.fire('Perhatian', friendlyLabel(k) + ' wajib diisi.', 'warning'); }
                if (lk.indexOf('no_hp') !== -1 && payload[k] && !isValidPhone(payload[k])) { hasError = true; Swal.fire('Perhatian', 'Nomor telepon tidak valid.', 'warning'); }
                if (lk.indexOf('koordinat') !== -1 && payload[k] && !isValidCoordinate(payload[k])) { hasError = true; Swal.fire('Perhatian', 'Koordinat tidak valid.', 'warning'); }
            });
            if (hasError) return;
            const idField = fieldOrder.find((f) => String(f).toLowerCase().indexOf('_id') !== -1) || fieldOrder[0];
            const idValue = (document.querySelector(`[data-field="${idField}"]`) || document.getElementById('field-' + idField)).value;
            if (!idValue) { Swal.fire('Error', 'ID siswa tidak ditemukan.', 'error'); return; }
            MockDataService.update('Siswa', idValue, payload)
                .then((resp) => {
                    if (resp && resp.status === 'success') {
                        Swal.fire('Sukses', 'Data siswa diperbarui.', 'success');
                        clearForm(); loadData();
                    } else {
                        Swal.fire('Gagal', resp.message || 'Tidak dapat menyimpan perubahan', 'error');
                    }
                })
                .catch((err) => Swal.fire('Error', err.message || err, 'error'));
        });

        document.getElementById('siswa-cancel').addEventListener('click', () => { clearForm(); });
        document.getElementById('siswa-refresh').addEventListener('click', () => { loadData(); });

        // initial load
        loadData();
    }

    global.renderFormForMenu = renderFormForMenu;
})(window);
