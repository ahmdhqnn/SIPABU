<!DOCTYPE html>
<html lang="id" suppressHydrationWarning>
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title inertia>SIPABU — Sistem Pelaporan Bukti Pembayaran UNSAP</title>
    <link rel="icon" type="image/png" href="/favicon.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
    <script>
        (function () {
            try {
                var stored = localStorage.getItem('sipabu-ui-theme');
                var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                if (stored === 'dark' || ((!stored || stored === 'system') && prefersDark)) {
                    document.documentElement.classList.add('dark');
                } else {
                    document.documentElement.classList.remove('dark');
                }
            } catch (e) {}
        })();
    </script>
    <style>
        #sipabu-boot-loader {
            position: fixed;
            inset: 0;
            z-index: 9999;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 16px;
            background-color: #fdfdfc;
            color: #1c1b18;
            transition: opacity 220ms ease;
        }
        html.dark #sipabu-boot-loader {
            background-color: #191816;
            color: #f3f2ee;
        }
        #sipabu-boot-loader .boot-track {
            width: 156px;
            height: 2px;
            border-radius: 9999px;
            overflow: hidden;
            background: rgba(28, 27, 24, 0.12);
        }
        html.dark #sipabu-boot-loader .boot-track {
            background: rgba(255, 255, 255, 0.12);
        }
        #sipabu-boot-bar {
            width: 42%;
            height: 100%;
            border-radius: 9999px;
            background: #b88917;
            transition: width 180ms ease;
            animation: bootSlide 1.25s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        html.dark #sipabu-boot-bar {
            background: #e3c144;
        }
        @keyframes bootSlide {
            0% { transform: translateX(-100%); }
            50% { transform: translateX(65%); }
            100% { transform: translateX(220%); }
        }
        #sipabu-boot-loader .boot-title {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            font-size: 12px;
            font-weight: 600;
            letter-spacing: 0.04em;
            line-height: 1.2;
        }
        #sipabu-boot-loader .boot-sub {
            font-family: 'JetBrains Mono', ui-monospace, monospace;
            font-size: 10px;
            letter-spacing: 0.1em;
            text-transform: uppercase;
            opacity: 0.55;
            margin-top: 4px;
        }
    </style>
    <noscript>
        <style>#sipabu-boot-loader { display: none !important; }</style>
    </noscript>
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])
    @inertiaHead
</head>
<body class="min-h-screen bg-background font-sans text-foreground antialiased selection:bg-yellow-bright/35 selection:text-foreground">
    <div id="sipabu-boot-loader" role="status" aria-live="polite" aria-label="Memuat SIPABU UNSAP">
        <img
            src="/assets/logo/unsap_logo.png"
            alt="Logo Universitas Sebelas April"
            width="44"
            height="44"
            style="width:44px;height:44px;object-fit:contain;"
        />
        <div class="boot-track">
            <div id="sipabu-boot-bar"></div>
        </div>
        <div style="text-align:center;">
            <div class="boot-title">SIPABU UNSAP</div>
            <div class="boot-sub">Memuat layanan pelaporan...</div>
        </div>
    </div>
    <script>
        window.setTimeout(function () {
            var el = document.getElementById('sipabu-boot-loader');
            if (el) {
                el.style.opacity = '0';
                window.setTimeout(function () { el.remove(); }, 220);
            }
        }, 3500);
    </script>
    @inertia
</body>
</html>
