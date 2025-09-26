    const pages = document.querySelectorAll('.page');
    const inputPesan = document.getElementById("pesan");
    const kirimButton = document.getElementById("kirim");
    const loadingSection = document.querySelector(".loading");
    const daruratBox = document.getElementById("darurat-level");
    const pesanResult = document.getElementById("pesan-result");
    const hasilResult = document.getElementById("hasil-result");

    function showPage(pageId) {
      pages.forEach(page => page.classList.remove('active'));
      document.getElementById(pageId).classList.add('active');
    }

    kirimButton.addEventListener("click", async () => {
      const text = inputPesan.value.trim();
      if (!text) {
        alert("Tolong isi pesannya dulu bro!");
        return;
      }

      loadingSection.style.display = "block";
      kirimButton.style.display = "none";
      inputPesan.disabled = true;

      // Perintah baru untuk analisis yang lebih spesifik
      const query = `Analisis pesan dari sudut pandang pasangan atau pacar. Berikan penilaian tingkat darurat: 'Rendah', 'Sedang', atau 'Tinggi'. Berikan analisis dan saran secara langsung dan ringkas. Jangan gunakan format JSON, Markdown, atau kode lainnya. Mulai responsmu dengan "Tingkat Darurat: [TINGKAT_DARURAT]|" lalu disusul analisis. Berikut pesannya: "${text}"`;
      const url = `https://api.sxtream.xyz/ai/ai-gpt4?query=${encodeURIComponent(query)}`;

      try {
        const res = await fetch(url);
        const data = await res.json();
        const fullResult = data.result;

        const parts = fullResult.split('|');
        let daruratLevel = 'rendah';
        let analysisText = fullResult;

        if (parts.length > 1) {
            const levelPart = parts[0].trim().toLowerCase();
            if (levelPart.includes('tingkat darurat: rendah')) {
                daruratLevel = 'rendah';
            } else if (levelPart.includes('tingkat darurat: sedang')) {
                daruratLevel = 'sedang';
            } else if (levelPart.includes('tingkat darurat: tinggi')) {
                daruratLevel = 'tinggi';
            }
            analysisText = parts.slice(1).join('|').trim();
        } else {
            // Logika fallback jika format tidak sesuai
            if (fullResult.toLowerCase().includes('tinggi') || fullResult.toLowerCase().includes('darurat tinggi')) {
                daruratLevel = 'tinggi';
            } else if (fullResult.toLowerCase().includes('sedang') || fullResult.toLowerCase().includes('darurat sedang')) {
                daruratLevel = 'sedang';
            }
            analysisText = fullResult;
        }

        let emoji = '';
        if (daruratLevel === 'rendah') emoji = '😁';
        else if (daruratLevel === 'sedang') emoji = '⚠️';
        else if (daruratLevel === 'tinggi') emoji = '🚨';

        pesanResult.textContent = text;
        hasilResult.textContent = analysisText;

        daruratBox.textContent = `Tingkat Darurat: ${emoji} ${daruratLevel.toUpperCase()}`;
        daruratBox.className = `darurat-box ${daruratLevel}`;

        showPage('result-page');
      } catch (err) {
        alert("Error mengambil data API! Coba lagi nanti ya.");
        console.error(err);
      } finally {
        loadingSection.style.display = "none";
        kirimButton.style.display = "block";
        inputPesan.disabled = false;
      }
    });
