(function (global) {
    function escapeHtml(value) {
        return String(value || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function formatNumber(value) {
        const numericValue = Number(value || 0);
        return Number.isFinite(numericValue) ? new Intl.NumberFormat('id-ID').format(numericValue) : '0';
    }

    function setText(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.innerText = value;
        }
    }

    function renderAdminDashboard(data) {
        setText('stat-total-siswa', formatNumber(data.stats.totalSiswa));
        setText('stat-total-dudi', formatNumber(data.stats.totalDudi));
        setText('stat-teralokasi', `${formatNumber(data.stats.placementRate)}%`);
        setText('stat-menunggu-penempatan', formatNumber(data.stats.pendingPlacement));

        if (window.initAdminChart) {
            window.initAdminChart(data.chart);
        }

        const activityList = document.getElementById('activity-list');
        if (activityList) {
            activityList.innerHTML = (data.recentActivity || []).slice(0, 4).map((item) => `
                <div class="flex gap-4 relative">
                    <div class="absolute left-[11px] top-8 bottom-0 w-0.5 bg-slate-100"></div>
                    <div class="w-6 h-6 rounded-full bg-blue-100 border-2 border-white text-blue-600 flex items-center justify-center text-[10px] z-10 flex-shrink-0"><i class="fa-solid ${item.icon}"></i></div>
                    <div>
                        <p class="text-sm font-bold text-slate-800">${escapeHtml(item.title)}</p>
                        <p class="text-xs text-slate-500 mt-0.5">${escapeHtml(item.description)}</p>
                        <span class="text-[10px] text-slate-400 mt-1 block">${escapeHtml(item.meta)}</span>
                    </div>
                </div>
            `).join('');
        }
    }

    function renderKajurDashboard(data) {
        setText('stat-total-siswa-kajur', formatNumber(data.stats.totalSiswa));
        setText('stat-menunggu-plotting', formatNumber(data.stats.pendingPlacement));
        setText('stat-guru-aktif', formatNumber(data.stats.activeGuru));

        const approvalsBody = document.getElementById('approval-table-body');
        if (approvalsBody) {
            approvalsBody.innerHTML = (data.approvals || []).map((item) => `
                <tr class="hover:bg-slate-50/50 transition-colors">
                    <td class="px-6 py-4">
                        <p class="font-bold text-slate-800">${escapeHtml(item.nama)}</p>
                        <p class="text-xs text-slate-500">NIS: ${escapeHtml(item.nis)} • ${escapeHtml(item.kelas)}</p>
                    </td>
                    <td class="px-6 py-4 font-medium text-slate-700">${escapeHtml(item.dudi)}</td>
                    <td class="px-6 py-4"><span class="px-2.5 py-1 bg-purple-50 text-purple-700 rounded-md text-xs font-bold uppercase tracking-wider">${escapeHtml(item.jalur)}</span></td>
                    <td class="px-6 py-4 text-right space-x-2">
                        <button class="bg-emerald-500 text-white px-4 py-2 rounded-lg hover:bg-emerald-600 transition shadow-sm font-semibold text-xs"><i class="fa-solid fa-check mr-1"></i> Setujui</button>
                        <button class="bg-red-50 text-red-600 px-4 py-2 rounded-lg border border-red-100 hover:bg-red-100 transition shadow-sm font-semibold text-xs"><i class="fa-solid fa-times mr-1"></i> Tolak</button>
                    </td>
                </tr>
            `).join('');
        }
    }

    function renderSiswaDashboard(data) {
        setText('siswa-status-label', data.status.label || 'Aktif');
        setText('siswa-status-detail', data.status.message || 'Data magang Anda belum tersedia.');
        setText('siswa-total-absensi', formatNumber(data.stats.totalAbsensi));
        setText('siswa-jurnal', formatNumber(data.stats.totalJurnal));
        setText('siswa-penempatan', data.status.company || '-');
    }

    function renderGuruDashboard(data) {
        setText('stat-siswa-bimbingan', formatNumber(data.stats.totalSiswa));
        setText('stat-menunggu-validasi', formatNumber(data.stats.pendingValidation));
        setText('stat-jadwal-monitoring', formatNumber(data.stats.monitoringSchedule));

        const journalList = document.getElementById('guru-journal-list');
        if (journalList) {
            journalList.innerHTML = (data.journals || []).map((item) => `
                <div class="flex flex-col md:flex-row gap-6 p-8 border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                    <div class="w-full md:w-48 h-32 rounded-xl bg-slate-200 overflow-hidden flex-shrink-0 border border-slate-200">
                        <div class="w-full h-full bg-slate-300 flex items-center justify-center text-slate-400">
                            <i class="fa-solid fa-image text-3xl"></i>
                        </div>
                    </div>
                    <div class="flex-1 flex flex-col justify-between">
                        <div>
                            <div class="flex justify-between items-start mb-2">
                                <div>
                                    <h4 class="font-bold text-lg text-slate-800">${escapeHtml(item.nama)}</h4>
                                    <p class="text-xs font-semibold text-primary"><i class="fa-solid fa-building mr-1"></i> ${escapeHtml(item.dudi)} • ${escapeHtml(item.tanggal)}</p>
                                </div>
                                <span class="px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold rounded-full uppercase tracking-wider animate-pulse">${escapeHtml(item.status)}</span>
                            </div>
                            <p class="text-sm text-slate-600 mt-3 leading-relaxed bg-white p-3 rounded-lg border border-slate-100 italic">"${escapeHtml(item.realisasi)}"</p>
                        </div>
                        <div class="mt-4 flex gap-3">
                            <button onclick="simulasikanValidasi('Guru')" class="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-bold shadow-md shadow-emerald-600/20 hover:bg-emerald-700 transition-colors active:scale-95"><i class="fa-solid fa-check-double mr-2"></i> Validasi & Setujui</button>
                            <button onclick="simulasikanFeedback()" class="px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm font-bold shadow-sm hover:bg-slate-50 transition-colors active:scale-95"><i class="fa-regular fa-comment-dots mr-2"></i> Beri Catatan Revisi</button>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    function renderIndustriDashboard(data) {
        setText('industri-total-siswa', formatNumber(data.stats.totalSiswa));
        setText('industri-kehadiran', `${formatNumber(data.stats.attendanceRate)}%`);
        setText('industri-pending-journals', formatNumber(data.stats.pendingJournals));

        const attendanceList = document.getElementById('industri-attendance-list');
        if (attendanceList) {
            attendanceList.innerHTML = (data.attendance || []).map((item) => `
                <li class="px-6 py-4 flex justify-between items-center hover:bg-slate-50 transition-colors">
                    <div class="flex items-center gap-4">
                        <div class="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">${escapeHtml(item.initials)}</div>
                        <div>
                            <p class="text-sm font-bold text-slate-800">${escapeHtml(item.nama)}</p>
                            <p class="text-xs text-slate-500 font-medium"><i class="fa-solid fa-right-to-bracket text-slate-400 mr-1"></i> ${escapeHtml(item.waktu)}</p>
                        </div>
                    </div>
                    <span class="px-3 py-1 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full text-xs font-bold uppercase">${escapeHtml(item.status)}</span>
                </li>
            `).join('');
        }
    }

    function buildFallbackData(roleKey) {
        const fallback = {
            Admin: {
                stats: { totalSiswa: 0, totalDudi: 0, placementRate: 0, pendingPlacement: 0 },
                chart: { labels: [], datasets: [{ label: 'Sudah Ditempatkan', data: [] }, { label: 'Belum Penempatan', data: [] }] },
                recentActivity: []
            },
            Kajur: {
                stats: { totalSiswa: 0, pendingPlacement: 0, activeGuru: 0 },
                approvals: []
            },
            Siswa: {
                status: { label: 'Belum Terdaftar', message: 'Data magang Anda belum tersedia.', company: '-' },
                stats: { totalAbsensi: 0, totalJurnal: 0 }
            },
            Guru: {
                stats: { totalSiswa: 0, pendingValidation: 0, monitoringSchedule: 0 },
                journals: []
            },
            Industri: {
                stats: { totalSiswa: 0, attendanceRate: 0, pendingJournals: 0 },
                attendance: []
            }
        };
        return fallback[roleKey] || fallback.Admin;
    }

    function renderRoleDashboard(roleKey) {
        const renderers = {
            Admin: renderAdminDashboard,
            Kajur: renderKajurDashboard,
            Siswa: renderSiswaDashboard,
            Guru: renderGuruDashboard,
            Industri: renderIndustriDashboard
        };

        const render = renderers[roleKey] || renderAdminDashboard;

        MockDataService.dashboard(roleKey)
            .then((resp) => {
                if (resp && resp.status === 'success' && resp.data) {
                    render(resp.data);
                } else {
                    render(buildFallbackData(roleKey));
                }
            })
            .catch(() => {
                render(buildFallbackData(roleKey));
            });
    }

    global.renderRoleDashboard = renderRoleDashboard;
})(window);
