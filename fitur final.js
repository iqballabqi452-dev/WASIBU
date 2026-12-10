(function () {
    // =====================================
    // WASIBU — EXTRA FEATURES
    // =====================================

    let metodePembayaranTerakhir = "-";
    let jenisPesananTerakhir = "-";
    let namaPelangganTerakhir = "-";
    let snapshotPesanan = [];

    // CSS TAMBAHAN
    const style = document.createElement("style");
    style.textContent = `
        .jumlah-keranjang {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-width: 24px;
            height: 24px;
            margin-left: 8px;
            padding: 0 6px;
            background: #e9b94f;
            color: #292522;
            border: 1px solid #292522;
            border-radius: 50px;
            font-size: 11px;
            font-weight: 900;
        }

        #toastWASIBU {
            position: fixed;
            left: 50%;
            bottom: 25px;
            z-index: 2000;
            max-width: calc(100% - 30px);
            padding: 13px 22px;
            background: #315744;
            color: #fff9eb;
            border: 2px solid #292522;
            box-shadow: 4px 4px 0 #292522;
            font-family: 'DM Sans', sans-serif;
            font-size: 13px;
            font-weight: 700;
            text-align: center;
            opacity: 0;
            visibility: hidden;
            transform: translate(-50%, 15px);
            transition: .25s ease;
        }

        #toastWASIBU.show {
            opacity: 1;
            visibility: visible;
            transform: translate(-50%, 0);
        }

        #strukWASIBU {
            position: fixed;
            inset: 0;
            z-index: 2001;
            display: none;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: rgba(26, 22, 19, .8);
        }

        .struk-kertas {
            position: relative;
            width: min(390px, 100%);
            max-height: 85vh;
            overflow-y: auto;
            padding: 28px 24px;
            background: #fff9eb;
            color: #292522;
            border: 2px solid #292522;
            box-shadow: 6px 6px 0 #e9b94f;
            font-family: 'DM Sans', sans-serif;
        }

        .struk-header {
            padding-bottom: 17px;
            border-bottom: 2px dashed #cbb997;
            text-align: center;
        }

        .struk-header h2 {
            color: #8d2938;
            font-family: 'Playfair Display', serif;
            font-size: 28px;
        }

        .struk-header p {
            margin-top: 4px;
            font-size: 10px;
            letter-spacing: 2px;
        }

        .struk-detail {
            padding: 15px 0;
            border-bottom: 1px dashed #cbb997;
            font-size: 12px;
        }

        .struk-detail p {
            margin: 5px 0;
        }

        .struk-item {
            display: flex;
            justify-content: space-between;
            gap: 12px;
            margin: 9px 0;
            font-size: 12px;
        }

        .struk-catatan {
            margin-top: 5px;
            color: #8d2938;
            font-size: 11px;
            font-style: italic;
            white-space: normal;
        }

        .struk-total {
            padding-top: 14px;
            border-top: 2px dashed #cbb997;
        }

        .struk-total p {
            display: flex;
            justify-content: space-between;
            margin: 7px 0;
            font-size: 12px;
        }

        .struk-total .grand-total {
            color: #8d2938;
            font-size: 18px;
            font-weight: 900;
        }

        .struk-footer {
            margin-top: 20px;
            text-align: center;
            font-size: 11px;
        }

        .struk-actions {
            display: flex;
            gap: 10px;
            margin-top: 20px;
        }

        .struk-actions button {
            flex: 1;
            padding: 11px 8px;
            border: 1px solid #292522;
            font-size: 11px;
            font-weight: 800;
            cursor: pointer;
        }

        .struk-cetak {
            background: #315744;
            color: white;
        }

        .struk-tutup {
            background: #8d2938;
            color: white;
        }

        @media print {
            body * {
                visibility: hidden !important;
            }

            #strukWASIBU,
            #strukWASIBU * {
                visibility: visible !important;
            }

            #strukWASIBU {
                position: absolute;
                inset: 0;
                display: block !important;
                padding: 0;
                background: white;
            }

            .struk-kertas {
                width: 100%;
                max-height: none;
                overflow: visible;
                border: none;
                box-shadow: none;
            }

            .struk-actions {
                display: none !important;
            }
        }
    `;

    document.head.appendChild(style);

    // =====================================
    // TOAST NOTIFICATION
    // =====================================

    const toast = document.createElement("div");
    toast.id = "toastWASIBU";
    document.body.appendChild(toast);

    let toastTimer;

    function tampilkanToast(pesan) {
        toast.textContent = pesan;
        toast.classList.add("show");

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {
            toast.classList.remove("show");
        }, 2200);
    }

    // =====================================
    // BADGE KERANJANG
    // =====================================

    function updateJumlahKeranjang() {
        const judul = document.querySelector(
            ".keranjang h2, .cart-box-heading h3"
        );

        if (!judul) return;

        let badge = document.querySelector(".jumlah-keranjang");

        if (!badge) {
            badge = document.createElement("span");
            badge.className = "jumlah-keranjang";
            judul.appendChild(badge);
        }

        const jumlah = typeof keranjang !== "undefined"
            ? keranjang.reduce(
                (total, item) => total + (Number(item.porsi) || 1), 0
            )
            : 0;

        badge.textContent = jumlah;
    }

    // =====================================
    // SIMPAN FUNGSI ASLI
    // =====================================

    const tambahKeKeranjangAsli = window.tambahKeKeranjang;
    const tampilkanKeranjangAsli = window.tampilkanKeranjang;
    const bayarAsli = window.bayar;
    const pilihPembayaranAsli = window.pilihPembayaran;
    const tutupPembayaranAsli = window.tutupPembayaran;
    const hapusItemAsli = window.hapusItem;
    const tampilkanKategoriAsli = window.tampilkanKategori;

    // =====================================
    // TAMBAH MENU
    // =====================================

    if (typeof tambahKeKeranjangAsli === "function") {
        window.tambahKeKeranjang = function (...args) {
            tambahKeKeranjangAsli.apply(this, args);

            updateJumlahKeranjang();
            tampilkanToast("✳ Menu berhasil ditambahkan!");
        };
    }

    // =====================================
    // UPDATE KERANJANG
    // =====================================

    if (typeof tampilkanKeranjangAsli === "function") {
        window.tampilkanKeranjang = function (...args) {
            tampilkanKeranjangAsli.apply(this, args);
            updateJumlahKeranjang();
        };
    }

    // =====================================
    // HAPUS MENU
    // =====================================

    if (typeof hapusItemAsli === "function") {
        window.hapusItem = function (...args) {
            hapusItemAsli.apply(this, args);

            updateJumlahKeranjang();
            tampilkanToast("Menu dihapus dari keranjang.");
        };
    }

    // =====================================
    // KATEGORI MENU
    // =====================================

    window.tampilkanKategori = function (kategori, tombol) {
        if (typeof tampilkanKategoriAsli === "function") {
            tampilkanKategoriAsli(kategori);
        }

        document.querySelectorAll(".category-button").forEach(button => {
            button.classList.remove("active");
        });

        if (tombol) {
            tombol.classList.add("active");
        } else {
            const tombolAktif = document.querySelector(
                `.category-button[onclick*="'${kategori}'"]`
            );

            if (tombolAktif) tombolAktif.classList.add("active");
        }
    };

    // =====================================
    // CHECKOUT
    // =====================================

    if (typeof bayarAsli === "function") {
        window.bayar = function (...args) {
            if (typeof keranjang === "undefined" || keranjang.length === 0) {
                bayarAsli.apply(this, args);
                return;
            }

            bayarAsli.apply(this, args);

            const pilihan = document.getElementById("pilihanPembayaran");

            if (!pilihan) return;

            pilihan.innerHTML = `
                <span class="section-label">WASIBU CHECKOUT</span>
                <h2>Detail Pesanan</h2>
                <p>Isi nama dan pilih jenis pesananmu.</p>

                <input
                    type="text"
                    id="namaPelanggan"
                    placeholder="Masukkan nama pemesan..."
                    maxlength="40"
                    style="
                        width:100%;
                        padding:13px;
                        margin:8px 0 17px;
                        border:1.5px solid #dfceb0;
                        background:#fff;
                        font:inherit;
                        font-size:13px;
                    "
                >

                <button type="button" class="payment-option"
                    onclick="pilihJenisPesanan('Dine In')">
                    <span>🍽️</span>
                    <span>
                        <strong>Dine In</strong>
                        <small>Makan di tempat</small>
                    </span>
                    <b>→</b>
                </button>

                <button type="button" class="payment-option"
                    onclick="pilihJenisPesanan('Take Away')">
                    <span>🥡</span>
                    <span>
                        <strong>Take Away</strong>
                        <small>Dibawa pulang</small>
                    </span>
                    <b>→</b>
                </button>
            `;
        };
    }

    // =====================================
    // PENGAMAN TEKS
    // =====================================

    function escapeHTML(teks) {
        return String(teks).replace(/[&<>"']/g, function (karakter) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[karakter];
        });
    }

    // =====================================
    // PILIH JENIS PESANAN
    // =====================================

    window.pilihJenisPesanan = function (jenis) {
        const inputNama = document.getElementById("namaPelanggan");
        const nama = inputNama ? inputNama.value.trim() : "";

        if (!nama) {
            tampilkanToast("Masukkan nama pemesan terlebih dahulu!");
            if (inputNama) inputNama.focus();
            return;
        }

        namaPelangganTerakhir = nama;
        jenisPesananTerakhir = jenis;

        const pilihan = document.getElementById("pilihanPembayaran");

        pilihan.innerHTML = `
            <span class="section-label">WASIBU CHECKOUT</span>
            <h2>Pilih Pembayaran</h2>
            <p>Hai, ${escapeHTML(nama)}! Pilih metode pembayaran.</p>

            <button type="button" class="payment-option"
                onclick="pilihPembayaran('Tunai')">
                <span>💵</span>
                <span>
                    <strong>Bayar Tunai</strong>
                    <small>Bayar langsung ke kasir</small>
                </span>
                <b>→</b>
            </button>

            <button type="button" class="payment-option"
                onclick="pilihPembayaran('QRIS')">
                <span>📱</span>
                <span>
                    <strong>QRIS</strong>
                    <small>Pembayaran melalui QRIS</small>
                </span>
                <b>→</b>
            </button>
        `;

        tampilkanToast("Jenis pesanan: " + jenis);
    };

    // =====================================
    // PILIH PEMBAYARAN
    // =====================================

    if (typeof pilihPembayaranAsli === "function") {
        window.pilihPembayaran = function (metode) {
            metodePembayaranTerakhir = metode;
            pilihPembayaranAsli.apply(this, arguments);
        };
    }

    // =====================================
    // BUAT STRUK
    // =====================================

    function buatStruk() {
        const struk = document.getElementById("strukWASIBU");

        if (!struk) return;

        let subtotal = 0;
        let daftarItem = "";

        snapshotPesanan.forEach(item => {
            const harga = Number(item.harga) || 0;
            const porsi = Number(item.porsi) || 1;
            const totalItem = harga * porsi;
            const catatan = String(item.catatan || "").trim();

            subtotal += totalItem;

            daftarItem += `
                <div class="struk-item">
                    <span>
                        <strong>${escapeHTML(item.nama || item.name || "Menu")}</strong>
                        × ${porsi}

                        ${catatan ? `
                            <div class="struk-catatan">
                                Catatan: ${escapeHTML(catatan)}
                            </div>
                        ` : ""}
                    </span>

                    <strong>Rp${totalItem.toLocaleString("id-ID")}</strong>
                </div>
            `;
        });

        const diskon = Math.round(subtotal * 0.1);
        const total = subtotal - diskon;

        struk.innerHTML = `
            <div class="struk-kertas">

                <div class="struk-header">
                    <h2>WASIBU</h2>
                    <p>WARUNG SI BUNGSU</p>
                    <p>GOOD FOOD, GOOD MOOD.</p>
                </div>

                <div class="struk-detail">
                    <p><strong>Nama:</strong> ${escapeHTML(namaPelangganTerakhir)}</p>
                    <p><strong>Jenis:</strong> ${escapeHTML(jenisPesananTerakhir)}</p>
                    <p><strong>Pembayaran:</strong> ${escapeHTML(metodePembayaranTerakhir)}</p>
                    <p><strong>Tanggal:</strong> ${new Date().toLocaleString("id-ID")}</p>
                </div>

                <div class="struk-detail">
                    ${daftarItem || "<p>Tidak ada item.</p>"}
                </div>

                <div class="struk-total">
                    <p>
                        <span>Subtotal</span>
                        <strong>Rp${subtotal.toLocaleString("id-ID")}</strong>
                    </p>

                    <p>
                        <span>Diskon 10%</span>
                        <strong>-Rp${diskon.toLocaleString("id-ID")}</strong>
                    </p>

                    <p class="grand-total">
                        <span>Total</span>
                        <strong>Rp${total.toLocaleString("id-ID")}</strong>
                    </p>
                </div>

                ${metodePembayaranTerakhir === "QRIS" ? `
                    <div class="struk-qris">
                        <p class="struk-qris-title">SCAN QRIS UNTUK PEMBAYARAN</p>
                        <img src="images/QRIS_WASIBU.png" alt="QRIS WASIBU">
                    </div>
                ` : ""}

                <div class="struk-footer">
                    <strong>TERIMA KASIH SUDAH MEMESAN!</strong>
                    <p>Sampai jumpa kembali di WASIBU ✳</p>
                </div>

                <div class="struk-actions">
                    <button type="button" class="struk-cetak"
                        onclick="window.print()">
                        Cetak Struk
                    </button>

                    <button type="button" class="struk-tutup"
                        onclick="tutupStruk()">
                        Tutup
                    </button>
                </div>

            </div>
        `;

        struk.style.display = "flex";
    }

    // =====================================
    // TUTUP STRUK
    // =====================================

    window.tutupStruk = function () {
        const struk = document.getElementById("strukWASIBU");

        if (struk) {
            struk.style.display = "none";
        }
    };

    // =====================================
    // TUTUP PEMBAYARAN
    // =====================================

    if (typeof tutupPembayaranAsli === "function") {
        window.tutupPembayaran = function (...args) {
            snapshotPesanan = typeof keranjang !== "undefined"
                ? keranjang.map(item => ({ ...item }))
                : [];

            tutupPembayaranAsli.apply(this, args);

            buatStruk();
            updateJumlahKeranjang();
        };
    }

    // =====================================
    // INISIALISASI
    // =====================================

    const strukContainer = document.createElement("div");
    strukContainer.id = "strukWASIBU";
    document.body.appendChild(strukContainer);

    updateJumlahKeranjang();

    // =====================================
    // POPUP VIDEO PROMO SAAT WEBSITE DIBUKA
    // =====================================

    const popupPromo = document.getElementById("popupPromo");
    const videoPromo = document.getElementById("videoPromo");

    if (popupPromo) {
        popupPromo.style.display = "flex";

        if (videoPromo) {
            videoPromo.muted = true;
            videoPromo.play().catch(() => {
                console.log("Video menunggu interaksi pengguna.");
            });
        }
    }

})();
