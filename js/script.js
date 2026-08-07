document.addEventListener('DOMContentLoaded', () => {
    // --- Theme Toggle Logic ---
    const themeToggleBtn = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    
    // Set initial icon based on current class
    if (document.documentElement.classList.contains('dark')) {
        themeIcon.classList.replace('ph-moon', 'ph-sun');
    }

    themeToggleBtn.addEventListener('click', () => {
        if (document.documentElement.classList.contains('dark')) {
            document.documentElement.classList.remove('dark');
            localStorage.theme = 'light';
            themeIcon.classList.replace('ph-sun', 'ph-moon');
        } else {
            document.documentElement.classList.add('dark');
            localStorage.theme = 'dark';
            themeIcon.classList.replace('ph-moon', 'ph-sun');
        }
    });

    // --- Navigation (SPA) Logic ---
    const navKalkulator = document.getElementById('navKalkulator');
    const navEdukasi = document.getElementById('navEdukasi');
    const viewKalkulator = document.getElementById('viewKalkulator');
    const viewEdukasi = document.getElementById('viewEdukasi');

    const switchView = (view) => {
        if (view === 'kalkulator') {
            viewKalkulator.classList.remove('hidden');
            viewEdukasi.classList.add('hidden');
            
            navKalkulator.classList.add('text-emerald-700', 'bg-emerald-50', 'dark:bg-emerald-900/30', 'dark:text-emerald-400');
            navKalkulator.classList.remove('text-slate-600', 'dark:text-slate-400', 'hover:bg-slate-50', 'dark:hover:bg-slate-800');
            
            navEdukasi.classList.remove('text-emerald-700', 'bg-emerald-50', 'dark:bg-emerald-900/30', 'dark:text-emerald-400');
            navEdukasi.classList.add('text-slate-600', 'dark:text-slate-400', 'hover:bg-slate-50', 'dark:hover:bg-slate-800');
        } else {
            viewEdukasi.classList.remove('hidden');
            viewKalkulator.classList.add('hidden');
            
            navEdukasi.classList.add('text-emerald-700', 'bg-emerald-50', 'dark:bg-emerald-900/30', 'dark:text-emerald-400');
            navEdukasi.classList.remove('text-slate-600', 'dark:text-slate-400', 'hover:bg-slate-50', 'dark:hover:bg-slate-800');
            
            navKalkulator.classList.remove('text-emerald-700', 'bg-emerald-50', 'dark:bg-emerald-900/30', 'dark:text-emerald-400');
            navKalkulator.classList.add('text-slate-600', 'dark:text-slate-400', 'hover:bg-slate-50', 'dark:hover:bg-slate-800');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    navKalkulator.addEventListener('click', () => switchView('kalkulator'));
    navEdukasi.addEventListener('click', () => switchView('edukasi'));


    // --- Core Kalkulator DOM Elements ---
    const form = document.getElementById('bmiForm');
    const btnHitung = document.getElementById('btnHitung');
    const btnReset = document.getElementById('btnReset');
    const btnExport = document.getElementById('btnExport');
    const btnExportHistory = document.getElementById('btnExportHistory');
    const btnClearHistory = document.getElementById('btnClearHistory');
    
    const emptyState = document.getElementById('emptyState');
    const resultContent = document.getElementById('resultContent');
    const historyTableBody = document.getElementById('historyTableBody');
    const historyEmpty = document.getElementById('historyEmpty');

    const inputs = {
        nama: document.getElementById('nama'),
        gender: document.getElementById('gender'),
        umur: document.getElementById('umur'),
        berat: document.getElementById('berat'),
        tinggi: document.getElementById('tinggi')
    };

    const errors = {
        nama: document.getElementById('err-nama'),
        gender: document.getElementById('err-gender'),
        umur: document.getElementById('err-umur'),
        berat: document.getElementById('err-berat'),
        tinggi: document.getElementById('err-tinggi')
    };

    const res = {
        namaLengkap: document.getElementById('resNamaLengkap'),
        imt: document.getElementById('resImt'),
        kategoriBadge: document.getElementById('resKategoriBadge'),
        tinggi: document.getElementById('resTinggi'),
        berat: document.getElementById('resBerat'),
        saran: document.getElementById('resSaran'),
        banner: document.getElementById('resultBanner'),
        indicator: document.getElementById('bmiIndicator')
    };

    // --- State ---
    let currentData = null;
    let bmiHistory = JSON.parse(localStorage.getItem('bmiHistory')) || [];

    // --- Configurations (Elegant Theme + Dark Mode Variants) ---
    const categories = [
        {
            max: 18.49,
            label: 'Berat Kurang',
            suggestion: 'Tingkatkan asupan kalori padat nutrisi. Lakukan latihan beban perlahan untuk membangun massa otot, dan konsultasikan dengan ahli gizi jika perlu.',
            bannerClass: 'bg-blue-50/80 dark:bg-blue-900/20',
            colorClass: 'text-blue-600 dark:text-blue-400',
            badgeClass: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800',
            icon: 'ph-arrow-down'
        },
        {
            min: 18.5, max: 24.99,
            label: 'Normal Ideal',
            suggestion: 'Proporsi tubuh Anda luar biasa. Pertahankan pola makan seimbang, jaga hidrasi, dan rutin berolahraga untuk memelihara kebugaran.',
            bannerClass: 'bg-emerald-50/80 dark:bg-emerald-900/20',
            colorClass: 'text-emerald-600 dark:text-emerald-400',
            badgeClass: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800',
            icon: 'ph-check-circle'
        },
        {
            min: 25.0, max: 29.99,
            label: 'Berat Berlebih',
            suggestion: 'Kurangi asupan gula berlebih dan karbohidrat sederhana. Tingkatkan intensitas aktivitas fisik aerobik ringan untuk menyeimbangkan kalori.',
            bannerClass: 'bg-amber-50/80 dark:bg-amber-900/20',
            colorClass: 'text-amber-600 dark:text-amber-400',
            badgeClass: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800',
            icon: 'ph-warning'
        },
        {
            min: 30.0,
            label: 'Obesitas',
            suggestion: 'Kondisi ini memerlukan perhatian ekstra. Disarankan untuk berkonsultasi dengan dokter gizi guna merancang program penurunan berat badan yang aman.',
            bannerClass: 'bg-red-50/80 dark:bg-red-900/20',
            colorClass: 'text-red-600 dark:text-red-400',
            badgeClass: 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800',
            icon: 'ph-warning-octagon'
        }
    ];

    // Helper for SweetAlert dynamic theme
    const swalConfig = () => ({
        background: document.documentElement.classList.contains('dark') ? '#1e293b' : '#ffffff',
        color: document.documentElement.classList.contains('dark') ? '#f8fafc' : '#1e293b',
        confirmButtonColor: document.documentElement.classList.contains('dark') ? '#3b82f6' : '#0f172a',
        customClass: { popup: 'rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl' }
    });

    // --- Functions ---
    const validate = () => {
        let isValid = true;
        if (!inputs.nama.value.trim()) { errors.nama.classList.remove('hidden'); inputs.nama.classList.add('border-red-500'); isValid = false; }
        if (!inputs.gender.value) { errors.gender.classList.remove('hidden'); inputs.gender.classList.add('border-red-500'); isValid = false; }
        const umurVal = parseInt(inputs.umur.value);
        if (isNaN(umurVal) || umurVal <= 0) { errors.umur.classList.remove('hidden'); inputs.umur.classList.add('border-red-500'); isValid = false; }
        const beratVal = parseFloat(inputs.berat.value);
        if (isNaN(beratVal) || beratVal <= 0) { errors.berat.classList.remove('hidden'); inputs.berat.classList.add('border-red-500'); isValid = false; }
        const tinggiVal = parseFloat(inputs.tinggi.value);
        if (isNaN(tinggiVal) || tinggiVal <= 0) { errors.tinggi.classList.remove('hidden'); inputs.tinggi.classList.add('border-red-500'); isValid = false; }
        return isValid;
    };

    const getCategory = (bmi) => {
        if (bmi < 18.5) return categories[0];
        if (bmi < 25) return categories[1];
        if (bmi < 30) return categories[2];
        return categories[3];
    };

    const saveToHistory = (data) => {
        bmiHistory.unshift(data);
        if (bmiHistory.length > 50) bmiHistory.pop();
        localStorage.setItem('bmiHistory', JSON.stringify(bmiHistory));
        renderHistory();
    };

    const renderHistory = () => {
        historyTableBody.innerHTML = '';
        
        if (bmiHistory.length === 0) {
            historyTableBody.parentElement.classList.add('hidden');
            historyEmpty.classList.remove('hidden');
            btnExportHistory.classList.add('opacity-50', 'pointer-events-none');
            btnClearHistory.classList.add('opacity-50', 'pointer-events-none');
            return;
        }

        historyTableBody.parentElement.classList.remove('hidden');
        historyEmpty.classList.add('hidden');
        btnExportHistory.classList.remove('opacity-50', 'pointer-events-none');
        btnClearHistory.classList.remove('opacity-50', 'pointer-events-none');

        bmiHistory.forEach(item => {
            let badgeClass = 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700';
            if (item.kategori.includes('Kurang')) badgeClass = 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/50';
            else if (item.kategori.includes('Normal')) badgeClass = 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50';
            else if (item.kategori.includes('Berlebih')) badgeClass = 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50';
            else if (item.kategori.includes('Obesitas')) badgeClass = 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/50';

            const tr = document.createElement('tr');
            tr.className = 'hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors';
            tr.innerHTML = `
                <td class="py-4 px-2 whitespace-nowrap text-slate-500 dark:text-slate-400">${item.timestamp}</td>
                <td class="py-4 px-2 font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">${item.nama}</td>
                <td class="py-4 px-2 text-center text-slate-700 dark:text-slate-300">${item.berat}</td>
                <td class="py-4 px-2 text-center text-slate-700 dark:text-slate-300">${item.tinggiCm}</td>
                <td class="py-4 px-2 text-center font-bold text-slate-800 dark:text-slate-100">${item.bmi}</td>
                <td class="py-4 px-2 text-center">
                    <span class="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest ${badgeClass}">
                        ${item.kategori}
                    </span>
                </td>
            `;
            historyTableBody.appendChild(tr);
        });
    };

    const calculateBMI = () => {
        if (!validate()) {
            Swal.fire({
                ...swalConfig(),
                icon: 'error',
                title: 'Formulir Belum Lengkap',
                text: 'Silakan periksa kembali data yang Anda masukkan.',
            });
            return;
        }

        const nama = inputs.nama.value.trim();
        const gender = inputs.gender.value;
        const umur = parseInt(inputs.umur.value);
        const berat = parseFloat(inputs.berat.value);
        const tinggiCm = parseFloat(inputs.tinggi.value);

        const tinggiM = tinggiCm / 100;
        const bmi = berat / (tinggiM * tinggiM);
        const formattedBmi = bmi.toFixed(2);
        const category = getCategory(bmi);

        const dateOpt = { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' };
        const timestamp = new Date().toLocaleString('id-ID', dateOpt);

        currentData = {
            nama, gender, umur, berat, tinggiCm, bmi: formattedBmi, kategori: category.label, saran: category.suggestion, timestamp: timestamp
        };

        // Update UI Result
        res.namaLengkap.textContent = nama;
        res.imt.textContent = formattedBmi;
        res.tinggi.textContent = `${tinggiCm}`;
        res.berat.textContent = `${berat}`;
        res.saran.textContent = category.suggestion;
        
        res.kategoriBadge.innerHTML = `<i class="ph ${category.icon} text-sm"></i> ${category.label}`;
        res.kategoriBadge.className = `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider ${category.badgeClass}`;
        
        res.banner.className = `p-8 pb-10 text-center relative transition-all duration-500 rounded-t-[2rem] ${category.bannerClass}`;
        res.imt.className = `text-7xl font-black tracking-tighter drop-shadow-sm transition-colors duration-500 ${category.colorClass}`;

        // Scale Indicator Animation
        let percentage = 0;
        if (bmi < 18.5) percentage = ((bmi - 10) / 8.5) * 25; 
        else if (bmi < 25) percentage = 25 + (((bmi - 18.5) / 6.5) * 25); 
        else if (bmi < 30) percentage = 50 + (((bmi - 25) / 5) * 25); 
        else percentage = 75 + (((Math.min(bmi, 40) - 30) / 10) * 25); 
        percentage = Math.max(0, Math.min(99, percentage)); 

        emptyState.classList.add('hidden');
        resultContent.classList.remove('hidden');
        
        void resultContent.offsetWidth;
        resultContent.classList.add('animate-slide-in');
        
        setTimeout(() => {
            res.indicator.style.left = `${percentage}%`;
        }, 400);

        if (window.innerWidth < 1024) {
            setTimeout(() => {
                resultContent.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        }

        saveToHistory(currentData);
    };

    const resetForm = () => {
        form.reset();
        Object.values(errors).forEach(err => err.classList.add('hidden'));
        Object.values(inputs).forEach(input => input.classList.remove('border-red-500'));
        
        currentData = null;
        res.indicator.style.left = '0%';
        
        resultContent.classList.add('hidden');
        resultContent.classList.remove('animate-slide-in');
        emptyState.classList.remove('hidden');
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const generateExcel = (dataArray, filename) => {
        const wb = XLSX.utils.book_new();
        let wsData = [
            ["LAPORAN HASIL INDEKS MASSA TUBUH (IMT)"],
            ["Dihasilkan oleh: Kalkulator IMT Elegan"],
            ["Waktu Ekspor: " + new Date().toLocaleString('id-ID')],
            [], 
            ["Waktu Kalkulasi", "Nama Lengkap", "Jenis Kelamin", "Umur", "Berat (kg)", "Tinggi (cm)", "IMT", "Kategori", "Saran"]
        ];

        dataArray.forEach(data => {
            wsData.push([
                data.timestamp, data.nama, data.gender, data.umur, data.berat, data.tinggiCm, parseFloat(data.bmi), data.kategori, data.saran
            ]);
        });

        const ws = XLSX.utils.aoa_to_sheet(wsData);
        ws['!cols'] = [ { wch: 20 }, { wch: 25 }, { wch: 15 }, { wch: 10 }, { wch: 12 }, { wch: 12 }, { wch: 10 }, { wch: 20 }, { wch: 75 } ];

        XLSX.utils.book_append_sheet(wb, ws, "Data IMT");
        XLSX.writeFile(wb, filename);

        Swal.fire({
            ...swalConfig(),
            icon: 'success',
            title: 'Berhasil Diunduh!',
            text: 'Laporan Excel Anda sudah siap.',
            timer: 3000,
            showConfirmButton: false,
            confirmButtonColor: '#10b981'
        });
    };

    const exportCurrentToExcel = () => {
        if (!currentData) return;
        generateExcel([currentData], `Laporan_IMT_${currentData.nama.replace(/\s+/g, '_')}.xlsx`);
    };

    const exportHistoryToExcel = () => {
        if (bmiHistory.length === 0) return;
        generateExcel(bmiHistory, `Seluruh_Riwayat_IMT.xlsx`);
    };

    const clearHistory = () => {
        Swal.fire({
            ...swalConfig(),
            title: 'Hapus Semua Riwayat?',
            text: "Data yang dihapus tidak dapat dikembalikan!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'Ya, hapus!', 
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                bmiHistory = [];
                localStorage.removeItem('bmiHistory');
                renderHistory();
                Swal.fire({
                    ...swalConfig(),
                    title: 'Terhapus!',
                    text: 'Riwayat kalkulasi berhasil dikosongkan.',
                    icon: 'success'
                });
            }
        });
    };

    // --- Event Listeners ---
    btnHitung.addEventListener('click', calculateBMI);
    btnReset.addEventListener('click', resetForm);
    btnExport.addEventListener('click', exportCurrentToExcel);
    btnExportHistory.addEventListener('click', exportHistoryToExcel);
    btnClearHistory.addEventListener('click', clearHistory);

    Object.values(inputs).forEach(input => {
        input.addEventListener('input', () => {
            const errorEl = errors[input.id];
            if (errorEl) {
                errorEl.classList.add('hidden');
                input.classList.remove('border-red-500');
            }
        });
    });

    renderHistory();
});
