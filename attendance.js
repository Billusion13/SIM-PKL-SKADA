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

    global.simulasikanAbsen = simulasikanAbsen;
})(window);
