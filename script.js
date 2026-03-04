  // ----- OCR state -----
    let selectedImageFile = null;

    // Handle file selection: show image preview
    function handleImageUpload(event) {
        const file = event.target.files[0];
        if (file) {
            selectedImageFile = file;
            document.getElementById('ocrStatus').innerHTML = `<i class="fas fa-check-circle" style="color:#10b981;"></i> Ready: ${file.name}`;

            // Show preview
            const reader = new FileReader();
            reader.onload = function(e) {
                const preview = document.getElementById('imagePreview');
                preview.src = e.target.result;
                document.getElementById('previewContainer').style.display = 'flex';
            };
            reader.readAsDataURL(file);
        } else {
            selectedImageFile = null;
            document.getElementById('ocrStatus').innerHTML = '<i class="fas fa-info-circle"></i> No image loaded';
            document.getElementById('previewContainer').style.display = 'none';
        }
    }

    // Extract text using Tesseract.js
    async function extractTextFromImage() {
        if (!selectedImageFile) {
            alert('Please select an image first.');
            return;
        }

        const statusEl = document.getElementById('ocrStatus');
        statusEl.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Processing OCR... (may take a few seconds)';

        try {
            const { data: { text } } = await Tesseract.recognize(
                selectedImageFile,
                'eng', // you can add more languages if needed
                {
                    logger: m => console.log(m) // optional: see progress in console
                }
            );

            // Put extracted text into input field and into the copyable textarea
            const trimmedText = text.trim();
            document.getElementById('textInput').value = trimmedText;
            document.getElementById('ocrResultText').value = trimmedText;

            statusEl.innerHTML = '<i class="fas fa-check-circle" style="color:#10b981;"></i> Text extracted!';
        } catch (error) {
            console.error(error);
            statusEl.innerHTML = '<i class="fas fa-exclamation-triangle" style="color:#ef4444;"></i> OCR failed.';
            alert('OCR extraction failed. Check console for details.');
        }
    }

    // Copy OCR result text to clipboard
    function copyOcrResult() {
        const textarea = document.getElementById('ocrResultText');
        textarea.select();
        document.execCommand('copy');
        // Optional feedback
        alert('Text copied to clipboard!');
    }

    // ----- QR / Barcode generation -----
    function generateQR() {
        let text = document.getElementById("textInput").value.trim();
        if (text === "") {
            alert("Please enter some text for QR code.");
            return;
        }
        const qrContainer = document.getElementById("qrcode");
        qrContainer.innerHTML = "";
        QRCode.toCanvas(text, { width: 200, margin: 1 }, function (error, canvas) {
            if (error) {
                console.error(error);
                alert("QR generation failed: " + error);
            } else {
                canvas.style.maxWidth = "100%";
                canvas.style.height = "auto";
                qrContainer.appendChild(canvas);
            }
        });
    }

    function generateBarcode() {
        let text = document.getElementById("textInput").value.trim();
        if (text === "") {
            alert("Please enter some text for barcode.");
            return;
        }
        try {
            JsBarcode("#barcode", text, {
                format: "CODE128",
                width: 2.0,
                height: 80,
                displayValue: true,
                fontSize: 16,
                font: "monospace",
                textMargin: 6,
                margin: 10
            });
        } catch (e) {
            alert("Barcode error: " + e);
        }
    }

    // ----- Case conversion -----
    function convertUpper() {
        let input = document.getElementById("textInput");
        input.value = input.value.toUpperCase();
        // Also update the copyable textarea
        document.getElementById('ocrResultText').value = input.value;
    }

    function convertLower() {
        let input = document.getElementById("textInput");
        input.value = input.value.toLowerCase();
        document.getElementById('ocrResultText').value = input.value;
    }

    // ----- Digit conversion functions (EN, CH, KH) -----
    function convertEN() {
        let input = document.getElementById("textInput");
        let str = input.value;
        const chineseNum = {
            '零':'0', '一':'1', '二':'2', '三':'3', '四':'4',
            '五':'5', '六':'6', '七':'7', '八':'8', '九':'9'
        };
        const khmerNum = {
            '០':'0', '១':'1', '២':'2', '៣':'3', '៤':'4',
            '៥':'5', '៦':'6', '៧':'7', '៨':'8', '៩':'9'
        };
        let converted = str.split('').map(ch => {
            if (chineseNum[ch]) return chineseNum[ch];
            if (khmerNum[ch]) return khmerNum[ch];
            return ch;
        }).join('');
        input.value = converted;
        document.getElementById('ocrResultText').value = converted;
    }

    function convertCH() {
        let input = document.getElementById("textInput");
        let str = input.value;
        const latinToChinese = {
            '0':'零', '1':'一', '2':'二', '3':'三', '4':'四',
            '5':'五', '6':'六', '7':'七', '8':'八', '9':'九'
        };
        let converted = str.split('').map(ch => {
            if (latinToChinese[ch]) return latinToChinese[ch];
            return ch;
        }).join('');
        input.value = converted;
        document.getElementById('ocrResultText').value = converted;
    }

    function convertKH() {
        let input = document.getElementById("textInput");
        let str = input.value;
        const latinToKhmer = {
            '0':'០', '1':'១', '2':'២', '3':'៣', '4':'៤',
            '5':'៥', '6':'៦', '7':'៧', '8':'៨', '9':'៩'
        };
        let converted = str.split('').map(ch => {
            if (latinToKhmer[ch]) return latinToKhmer[ch];
            return ch;
        }).join('');
        input.value = converted;
        document.getElementById('ocrResultText').value = converted;
    }

    // ----- Download functions -----
    function downloadQR() {
        const qrCanvas = document.querySelector("#qrcode canvas");
        if (!qrCanvas) {
            alert("No QR code generated yet. Click 'Generate QR' first.");
            return;
        }
        const link = document.createElement('a');
        link.download = 'qr-code.png';
        link.href = qrCanvas.toDataURL('image/png');
        link.click();
    }

    function downloadBarcode() {
        const barcodeCanvas = document.getElementById('barcode');
        if (!barcodeCanvas || barcodeCanvas.width === 0 || barcodeCanvas.height === 0) {
            alert("No barcode generated yet. Click 'Generate Barcode' first.");
            return;
        }
        const link = document.createElement('a');
        link.download = 'barcode.png';
        link.href = barcodeCanvas.toDataURL('image/png');
        link.click();
    }

    // Initial demo
    window.onload = function() {
        document.getElementById("textInput").value = ""; // placeholder
        document.getElementById("ocrResultText").value = ""; // initial sync
        generateQR();
        generateBarcode();
    };