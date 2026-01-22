// Wheel configuration
let items = ['Andi', 'Citra', 'Dewi', 'Fajar', 'Gita', 'Hadi'];
let currentRotation = 0;
let isSpinning = false; //digunakan untuk mencegah interaksi saat roda berputar maksudnya agar tidak bisa menambah atau menghapus item saat roda berputar
let particles = []; // digunakan untuk menyimpan partikel saat roda berputar maksudnya agar ada efek partikel saat roda berputar     
let confetti = []; // digunakan untuk menyimpan konfeti saat roda berhenti berputar maksudnya agar ada efek konfeti saat roda berhenti berputar
let blacklistName = []; 
let cheatMode = false;
let blacklistMode = false;





// Dark vibrant color palette for wheel segments
const colors = [
    '#FF0080', '#00F2FE', '#4FACFE', '#8A2BE2', 
    '#FF1744', '#08cde3ff', '#7C4DFF', '#FF4081',
    '#00BCD4', '#E040FB', '#FF6E40', '#1DE9B6',
    '#FF5252', '#536DFE', '#FF9100', '#00E676'
];

// DOM elements
const canvas = document.getElementById('wheelCanvas');
const ctx = canvas.getContext('2d');
const spinBtn = document.getElementById('spinBtn');
const itemInput = document.getElementById('itemInput');
const addBtn = document.getElementById('addBtn');
const clearBtn = document.getElementById('clrBtn')
const itemsList = document.getElementById('itemsList');
const result = document.getElementById('result');
const resultText = document.getElementById('resultText');
const removeWinnerBtn = document.getElementById('remove-winner-btn');

// Initialize
drawWheel(); //ini untuk menggambar roda pada awalnya
updateItemsList(); //ini untuk memperbarui daftar item pada awalnya maksudnya agar daftar item sesuai dengan array items

// Continuous animation loop for particles
function continuousAnimation() {
    if (particles.length > 0 || confetti.length > 0 || isSpinning) {
        drawWheel();
    }
    requestAnimationFrame(continuousAnimation); // Memanggil fungsi ini secara berulang untuk animasi terus-menerus requestAnimationFrame diambil dari API browser yang digunakan untuk membuat animasi yang halus dengan memanggil fungsi callback sebelum browser melakukan repaint
}
continuousAnimation(); //ini untuk memulai loop animasi terus-menerus dengan memanggil fungsi continuousAnimation

// Event listeners
spinBtn.addEventListener('click', spinWheel); // ini untuk menambahkan event listener pada tombol spinBtn yang akan memanggil fungsi spinWheel saat tombol diklik, spinwheel diambil dari nama fungsi yang digunakan untuk memutar roda 
addBtn.addEventListener('click', addItem);
clearBtn.addEventListener('click', clearNames);
removeWinnerBtn.addEventListener('click', function() {
    const winnerName = resultText.textContent;
    const winnerIndex = items.indexOf(winnerName);

    if(winnerIndex > -1) {
        items.splice(winnerIndex, 1);

        const blacklistIndex = blacklistName.indexOf(winnerName);
        if(blacklistIndex > -1) {
            blacklistName.splice(blacklistIndex, 1);
        }


        drawWheel();
        updateItemsList();

        
        result.classList.add('hidden');
        removeWinnerBtn.classList.add('hidden');
        resultText.textContent = '-';
    }
});

itemInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addItem();

        if (cheatMode || blacklistMode) {
            if(itemInput.value.trim() !== '') {
                spinWheel();
            }
        } else {
            addItem();
        }     
});


 document.addEventListener('keydown', function(e) { 
    console.log("Key down:", e.key, "CapsLock active:", e.getModifierState('CapsLock'));

                if (e.key === 'CapsLock') {
                    cheatMode = true;
                    blacklistMode = false;
                    activateCheatMode();
                    console.log("CHEAT MODE diaktifkan");
                }
                
                // Shift untuk blacklist mode
                if (e.key === 'Shift' && !cheatMode) {
                    blacklistMode = true;
                    activateCheatMode();
                    console.log("BLACKLIST MODE diaktifkan");
                }
            });


 document.addEventListener('keyup', function(e) {
                if (e.key === 'CapsLock') {
                    cheatMode = false;
                    deactivateCheatMode();
                     console.log("CHEAT MODE dimatikan");
                }
                
                if (e.key === 'Shift') {
                    blacklistMode = false;
                    deactivateCheatMode();
                    console.log("BLACKLIST MODE dimatikan");
                }
            });


function activateCheatMode() {
    itemInput.classList.add('cheat-mode');
    itemInput.focus();
    itemInput.value = '';

    if(!itemInput.hasAttribute('data-original-placeholder')) {
        itemInput.setAttribute('data-original-placeholder', itemInput.placeholder);
    }
}


function deactivateCheatMode() { 
    if(!cheatMode && !blacklistMode) {
        itemInput.classList.remove('cheat-mode');
        itemInput.value = '';

        const originalPlaceholder = itemInput.getAttribute('data-original-placeholder');
        if(originalPlaceholder) {
            itemInput.placeholder = originalPlaceholder;
        }
    }
}

// Draw the wheel
function drawWheel() {
    const centerX = canvas.width / 2; //digunakan untuk mendapatkan posisi tengah sumbu x dari canvas maksudnya agar roda berada di tengah canvas
    const centerY = canvas.height / 2; //digunakan untuk mendapatkan posisi tengah sumbu y dari canvas makdsudnya agar roda berada di tengah canvas
    const radius = canvas.width / 2 - 10; //digunakan untuk menentukan jari-jari roda dengan mengurangi 10 piksel dari setengah lebar canvas agar ada jarak antara roda dan tepi canvas
    
    if (items.length === 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw empty wheel with gradient
        const emptyGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        emptyGradient.addColorStop(0, 'rgba(79, 172, 254, 0.3)'); // ini untuk memberikan efek gradasi pada roda kosong
        emptyGradient.addColorStop(1, 'rgba(138, 43, 226, 0.3)'); // ini untuk memberikan efek gradasi pada roda kosong, bedanya 0 dan 1 adalah posisi gradasi jika 0 maka gradasi dimulai dari tengah dan jika 1 maka gradasi dimulai dari tepi
        ctx.fillStyle = emptyGradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.fill();
        
        // Add glow border
        ctx.strokeStyle = 'rgba(79, 172, 254, 0.5)';
        ctx.lineWidth = 3;
        ctx.shadowBlur = 20;
        ctx.shadowColor = 'rgba(79, 172, 254, 0.8)';
        ctx.stroke();
        ctx.shadowBlur = 0; // matikan efek shadowBlur setelah digunakan maksudnya saat menggambar elemen lain tidak terpengaruh oleh shadowBlur
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'; // Warna teks putih dengan sedikit transparansi untuk kontras yang baik pada latar belakang
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(79, 172, 254, 0.8)';
        ctx.fillText('Add items to spin!', centerX, centerY);
        ctx.shadowBlur = 0;
        return;
    }
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw particles
    particles.forEach((p, index) => { // untuk menggambar partikel saat roda berputar
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, 2 * Math.PI);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
        ctx.globalAlpha = 1; // reset alpha setelah menggambar partikel maksudnya alpha adalah tingkat transparansi
        
        // Update particle
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.02; 
        
        if (p.alpha <= 0) {
            particles.splice(index, 1);
        }
    });
    
    // Draw confetti
    confetti.forEach((c, index) => {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotation);
        ctx.fillStyle = c.color;
        ctx.globalAlpha = c.alpha;
        ctx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size * 2);
        ctx.restore();
        ctx.globalAlpha = 1;
        
        // Update confetti
        c.x += c.vx;
        c.y += c.vy;
        c.vy += 0.3; // gravity
        c.rotation += c.rotationSpeed;
        c.alpha -= 0.01;
        
        if (c.alpha <= 0 || c.y > canvas.height) {
            confetti.splice(index, 1);
        }
    });
    
    const anglePerItem = (2 * Math.PI) / items.length;
    
    items.forEach((item, index) => {
        const startAngle = index * anglePerItem + currentRotation;
        const endAngle = startAngle + anglePerItem;
        
        // Draw segment with gradient
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        const baseColor = colors[index % colors.length];
        gradient.addColorStop(0, lightenColor(baseColor, 30));
        gradient.addColorStop(0.7, baseColor);
        gradient.addColorStop(1, darkenColor(baseColor, 20));
        
        ctx.beginPath();
        ctx.fillStyle = gradient;
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.lineTo(centerX, centerY);
        ctx.fill();
        
        // Draw glowing border
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 10;
        ctx.shadowColor = baseColor;
        ctx.stroke();
        ctx.shadowBlur = 0;
        
        // Draw text
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(startAngle + anglePerItem / 2);
        ctx.textAlign = 'center';
        ctx.fillStyle = 'white';
        const fontSize = Math.max(10, 150 / items.length);
        ctx.font = `bold ${fontSize}px Arial`;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 3;
        ctx.fillText(item, radius / 1.5, 5);
        ctx.restore();
    });
    
    // Draw center circle with gradient and glow
    const centerGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 30);
    centerGradient.addColorStop(0, '#4facfe');
    centerGradient.addColorStop(1, '#00f2fe');
    ctx.beginPath();
    ctx.fillStyle = centerGradient;
    ctx.arc(centerX, centerY, 30, 0, 2 * Math.PI);
    ctx.fill();
    
    // Add glowing border to center
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 3;
    ctx.shadowBlur = 15;
    ctx.shadowColor = 'rgba(79, 172, 254, 0.8)';
    ctx.stroke();
    ctx.shadowBlur = 0;
}

// Helper function to lighten colors
function lightenColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.min(255, (num >> 16) + amt);
    const G = Math.min(255, (num >> 8 & 0x00FF) + amt);
    const B = Math.min(255, (num & 0x0000FF) + amt);
    return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
}

// Helper function to darken colors
function darkenColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.max(0, (num >> 16) - amt);
    const G = Math.max(0, (num >> 8 & 0x00FF) - amt);
    const B = Math.max(0, (num & 0x0000FF) - amt);
    return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
}

function disableControls() {
    addBtn.disabled = true;
    itemInput.disabled = true;
    clearBtn.disabled = true;

    document.querySelectorAll('.btn-remove').forEach(btn => btn.disabled = true);
}

function enableControls() {
    addBtn.disabled = false;
    itemInput.disabled = false;
    clearBtn.disabled = false;

    document.querySelectorAll('.btn-remove').forEach(btn => btn.disabled = false);
}

// Spin the wheel
function spinWheel() {
    if (isSpinning || items.length === 0) return;

    if ((cheatMode || blacklistMode) && itemInput.value.trim() === '') {
        console.log("Mode cheat aktif tapi input kosong - spin normal");
    }
    
    isSpinning = true;
    spinBtn.disabled = true;
    result.classList.add('hidden'); //untuk menyembunyikan hasil sebelumnya saat memulai putaran baru maksudnya agar hasil sebelumnya tidak terlihat saat roda mulai berputar
    removeWinnerBtn.classList.add('hidden');
    disableControls();

    // Add spin particles
    createSpinParticles();

    //dapatkkan target pemenang
    let targetWinner = null;
    let winnerIndex = null;
    let cheatType = "normal";

    console.log("=== START SPIN ===");
    console.log("Items:", items);
    console.log("Current rotation:", currentRotation);

    if (cheatMode && itemInput.value.trim() !== '') {
        const input = itemInput.value.trim().toLowerCase();
        console.log("CHEAT MODE: Mencari nama dengan substring:", input);

        const matches = [];
        const matchIndices = [];

        items.forEach((item, index) => {
            if (item.toLowerCase().includes(input) && !blacklistName.includes(item)) {
                matches.push(item);
                matchIndices.push(index);
            }
        });

        console.log("Ditemukan matches:", matches);
    
        if (matches.length > 0) {
        
                const randomIndex = Math.floor(Math.random() * matches.length);
                targetWinner = matches[randomIndex];
                winnerIndex = matchIndices[randomIndex];
                cheatType = matches.length > 1 ? "substring-match" : "exact-match";
                console.log(`Target winner (${cheatType}): ${targetWinner} at index ${winnerIndex}`);
        } else {
            const availableNames = items.filter(name => !blacklistName.includes(name));
            if (availableNames.length > 0) {
                targetWinner = availableNames[Math.floor(Math.random() * availableNames.length)];
                winnerIndex = items.indexOf(targetWinner);
                cheatType = "fallback-random";
                console.log(`Fallback random: ${targetWinner}`);
            }
        }
    }       

    else if (blacklistMode && itemInput.value.trim() !== '') {
        const input = itemInput.value.trim().toLowerCase();
        console.log("BLACKLIST MODE: Mencari untuk blacklist:", input);

        const matches = items.filter(item => 
            item.toLowerCase().includes(input) && !blacklistName.includes(item)
        );

         console.log("Items untuk di-blacklist:", matches);
        
        if (matches.length > 0 && items.length - blacklistName.length > 1) {
            matches.forEach(item => {
                if (!blacklistName.includes(item)) {
                    blacklistName.push(item);
                    console.log(`✅ ${item} ditambahkan ke blacklist`);
                }
            });
            updateItemsList(); 


            const availableNames = items.filter(name => !blacklistName.includes(name));
            if (availableNames.length > 0) {
                targetWinner = availableNames[Math.floor(Math.random() * availableNames.length)];
                winnerIndex = items.indexOf(targetWinner);
                cheatType = "blacklist-spin";
                console.log(`Spin setelah blacklist: ${targetWinner}`);
            }
        } else {
            console.log("Tidak ada item untuk di-blacklist atau hanya tersisa 1 item");
        }

        itemInput.value = '';
    }


    if (targetWinner === null) {
        console.log("Mode NORMAL: Spin random")
        const availableNames = items.filter(name => !blacklistName.includes(name));
        
        if (availableNames.length > 0) {
            targetWinner = availableNames[Math.floor(Math.random() * availableNames.length)];
            winnerIndex = items.indexOf(targetWinner); 
            console.log(`Random winner: ${targetWinner}`);
        } else {
            
            targetWinner = items[Math.floor(Math.random() * items.length)];
            winnerIndex = items.indexOf(targetWinner);
            console.log(`All blacklisted, random dari semua: ${targetWinner}`);
        }
    }
    
    // Random spin parameters
    const minSpins = 5; // untuk menentukan jumlah putaran minimum saat roda berputar maksudnya agar roda berputar minimal 5 kali sebelum berhenti
    const maxSpins = 8; // untuk menentukan jumlah putaran maksimum saat roda berputar maksudnya agar roda berputar maksimal 8 kali sebelum berhenti
    const spins = minSpins + Math.random() * (maxSpins - minSpins);

    let totalRotation;
    const anglePerItem = (2 * Math.PI) / items.length;

    console.log(`📐 Angle per item: ${anglePerItem.toFixed(4)} rad`);
    console.log(`🎯 Target winner index: ${winnerIndex}`);
    console.log(`🔄 Current rotation: ${currentRotation.toFixed(4)} rad`);

    if(winnerIndex !== null && winnerIndex >= 0) {
        const targetAngleForItem = (winnerIndex * anglePerItem) + (anglePerItem / 2);
        const targetAngleFromCurrent = (3 * Math.PI / 2) - targetAngleForItem;
        const fullRotations = spins * 2 * Math.PI;

        totalRotation = fullRotations + targetAngleFromCurrent - currentRotation;
        console.log(`📐 Target angle for item ${winnerIndex}: ${targetAngleForItem.toFixed(4)} rad`);
        console.log(`🎯 Need to rotate to 270°: ${targetAngleFromCurrent.toFixed(4)} rad`);
        console.log(`🌀 Full rotations: ${fullRotations.toFixed(4)} rad`);
        console.log(`🔢 Total rotation needed: ${totalRotation.toFixed(4)} rad`);

    } else {
        totalRotation = spins * 2 * Math.PI;
        console.log(`🌀 Random spin: ${totalRotation.toFixed(4)} rad`);
    }

    const duration = 5000; // 5 seconds
    const startTime = Date.now(); // untuk mendapatkan waktu saat roda mulai berputar dalam milidetik
    const startRotation = currentRotation; // untuk menyimpan posisi rotasi awal roda sebelum berputar
    
    function animate() { // fungsi animasi untuk memutar roda
        const elapsed = Date.now() - startTime; // untuk menghitung waktu yang telah berlalu sejak roda mulai berputar
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function (ease-out cubic with bounce)
        const easeOut = 1 - Math.pow(1 - progress, 3);
        
        currentRotation = startRotation + totalRotation * easeOut;
        
        // Add particles during spin
        if (Math.random() < 0.3 && progress < 0.9) { // untuk menambahkan partikel selama roda berputar dengan probabilitas 30% pada setiap frame animasi dan hanya selama 90% dari durasi putaran maksudnya agar partikel tidak terlalu banyak dan hanya muncul saat roda hampir berhenti
            createSpinParticles();
        }
        
        drawWheel();
        
        if (progress < 1) {
            requestAnimationFrame(animate); // untuk melanjutkan animasi dengan memanggil fungsi animate lagi pada frame berikutnya
        } else {
            // Normalize rotation
            currentRotation = currentRotation % (2 * Math.PI);
            
            // Calculate winner - arrow points at top (270 degrees or 3π/2)
            // We need to find which segment is at the top position
            const anglePerItem = (2 * Math.PI) / items.length;
            const arrowAngle = (3 * Math.PI / 2); // Top position
            
            // Calculate which segment is under the arrow
            // Subtract current rotation and normalize
            let targetAngle = (arrowAngle - currentRotation) % (2 * Math.PI); 
            if (targetAngle < 0) targetAngle += 2 * Math.PI;
            
            // Find the segment index
            const finalWinnerIndex = Math.floor(targetAngle / anglePerItem) % items.length;
            const finalWinner = items[finalWinnerIndex];

            console.log(`Final winner: ${finalWinner} (index ${finalWinnerIndex})`);
            console.log(`Cheat type: ${cheatType}`);
            

            const winnerColor = colors[finalWinnerIndex % colors.length];
            const arrowElement = document.querySelector('#arrow polygon');
            if (arrowElement) {
                arrowElement.style.fill = winnerColor;
            }

            // Create confetti explosion
            createConfetti(); 
            
            // Show result
            setTimeout(() => {
                resultText.textContent = finalWinner;
                result.classList.remove('hidden');
                removeWinnerBtn.classList.remove('hidden');
                
                isSpinning = false;
                spinBtn.disabled = false;
                enableControls();

                if (cheatMode || blacklistMode) {
                    cheatMode = false;
                    blacklistMode = false;
                    deactivateCheatMode();
                    itemInput.value = '';
                }
                
            }, 500);
        }
    }
    
    animate();
}

// Create spinning particles
function createSpinParticles() {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = canvas.width / 2 - 10;
    
    for (let i = 0; i < 5; i++) {
        const angle = Math.random() * 2 * Math.PI;
        const distance = radius + Math.random() * 20;
        const x = centerX + Math.cos(angle) * distance;
        const y = centerY + Math.sin(angle) * distance;
        
        particles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * 2,
            vy: Math.sin(angle) * 2,
            size: Math.random() * 4 + 2,
            alpha: 1,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }
}

// Create confetti explosion
function createConfetti() {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    
    for (let i = 0; i < 50; i++) {
        const angle = Math.random() * 2 * Math.PI;
        const velocity = Math.random() * 8 + 4;
        
        confetti.push({
            x: centerX,
            y: centerY,
            vx: Math.cos(angle) * velocity,
            vy: Math.sin(angle) * velocity - 5,
            size: Math.random() * 8 + 4,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.3,
            alpha: 1,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }
    
    // Continue animation for confetti
    animateConfetti();
}

// Animate confetti
function animateConfetti() {
    if (confetti.length > 0) {
        drawWheel();
        requestAnimationFrame(animateConfetti);
    }
}

// Add item to wheel
function addItem() {
    const itemName = itemInput.value.trim();
    
    if (itemName === '') {
        alert('Please enter an item name!');
        return;
    }
    
    if (items.includes(itemName)) {
        alert('This item already exists!');
        return;
    }
    
    items.push(itemName);
    itemInput.value = '';
    drawWheel();
    updateItemsList();
}

// Remove item from wheel
function removeItem(index) {
    if (isSpinning) {
        alert('Cannot remove items while spinning!');
        return;
    }
    
    items.splice(index, 1);
    drawWheel();
    updateItemsList();
    result.classList.add('hidden');
}

// Update items list display
function updateItemsList() {
    itemsList.innerHTML = '';
    
    if (items.length === 0) {
        itemsList.innerHTML = '<li style="text-align: center; color: #999;">No items yet. Add some!</li>';
        return;
    }


    items.forEach((item, index) => {
        const li = document.createElement('li');

        if (blacklistName.includes(item)) {
        li.classList.add('blacklisted');
        li.style.opacity = '0.5';
        li.style.textDecoration = 'line-through';
        li.style.color = '#888';
    }
        
        const span = document.createElement('span');
        span.textContent = item;

         if (blacklistName.includes(item)) {
            const indicator = document.createElement('span');
            indicator.textContent = ' (blacklisted)';
            indicator.style.color = '#f00';
            indicator.style.fontSize = '0.8em';
            indicator.style.marginLeft = '5px';
            span.appendChild(indicator);
        }
        
        const removeBtn = document.createElement('button');
        removeBtn.textContent = 'Remove';
        removeBtn.className = 'btn btn-remove';
        removeBtn.onclick = () => removeItem(index);
        
        li.appendChild(span);
        li.appendChild(removeBtn);
        itemsList.appendChild(li);
    });
}

function clearNames() {
    if(isSpinning) {
        alert('Cannot remove all items while spinning!');
        return;
    }

    if(items.length > 0 && !confirm('Are you dure delete all items?')) {
        return;
    }

    items = [];

    currentRotation = 0;

    particles = [];
    confetti = [];

    drawWheel();
    updateItemsList();

    result.classList.add('hidden');

    const arrowElement = document.querySelector('#arrow  polygon');
    if (arrowElement) {
        arrowElement.style.fill = '';
    }
}
