(function (global) {
    function simulasikanAbsen(tipe) {
        Swal.fire({
            title: 'Mendapatkan Lokasi GPS...',
            html: '<span class="text-sm text-slate-500">Mencari satelit dan akurasi perangkat...</span>',
            icon: 'info',
            timer: 1800,
            timerProgressBar: true,
            showConfirmButton: false,
            didOpen: () => { Swal.showLoading(); }
        }).then(() => {
            Swal.fire({
                title: 'Absensi Berhasil!',
                html: `Anda telah mencatat <b>Absen ${tipe}</b>.<br><br><span class="text-xs bg-slate-100 p-2 rounded block">Koordinat: -7.55611, 110.83167 (Sesuai Radius)</span>`,
                icon: 'success',
                confirmButtonColor: '#2563eb',
                confirmButtonText: 'Tutup'
            });
        });
    }

    function handleSubmitJurnal() {
        Swal.fire({
            title: 'Jurnal Terkirim!',
            text: 'Jurnal harian dan foto kegiatan berhasil diunggah. Menunggu verifikasi dari Pembimbing.',
            icon: 'success',
            confirmButtonColor: '#2563eb'
        });
    }

    function simulasikanValidasi(roleName) {
        Swal.fire({
            title: 'Validasi Berhasil',
            text: `Jurnal siswa telah divalidasi oleh Anda selaku ${roleName}.`,
            icon: 'success',
            confirmButtonColor: '#16a34a'
        });
    }

    function simulasikanFeedback() {
        Swal.fire({
            title: 'Kirim Revisi',
            input: 'textarea',
            inputLabel: 'Catatan untuk siswa',
            inputPlaceholder: 'Tulis revisi atau perbaikan yang harus dilakukan siswa...',
            showCancelButton: true,
            confirmButtonColor: '#2563eb',
            cancelButtonColor: '#dc2626',
            confirmButtonText: 'Kirim Catatan'
        }).then((result) => {
            if (result.isConfirmed && result.value) {
                Swal.fire('Terkirim!', 'Catatan revisi telah dikirim ke notifikasi siswa.', 'success');
            }
        });
    }

    global.simulasikanAbsen = simulasikanAbsen;
    global.handleSubmitJurnal = handleSubmitJurnal;
    global.simulasikanValidasi = simulasikanValidasi;
    global.simulasikanFeedback = simulasikanFeedback;
})(window);
