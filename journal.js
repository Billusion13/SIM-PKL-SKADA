(function (global) {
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

    global.handleSubmitJurnal = handleSubmitJurnal;
    global.simulasikanValidasi = simulasikanValidasi;
    global.simulasikanFeedback = simulasikanFeedback;
})(window);
