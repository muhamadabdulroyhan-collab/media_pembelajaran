// DOM Elements
const loginScreen = document.getElementById('login');
const slidesScreen = document.getElementById('slides');
const quizScreen = document.getElementById('quiz');

const startBtn = document.getElementById('startBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const narrateBtn = document.getElementById('narrateBtn');
const toQuizBtn = document.getElementById('toQuizBtn');
const exitBtn = document.getElementById('exitBtn');
const submitQuizBtn = document.getElementById('submitQuiz');
const backToSlidesBtn = document.getElementById('backToSlides');

const studentNameInput = document.getElementById('studentName');
const studentClassInput = document.getElementById('studentClass');
const userNameDisplay = document.getElementById('userNameDisplay');
const userClassDisplay = document.getElementById('userClassDisplay');

const slides = document.querySelectorAll('.slide');
const currentSlideNum = document.getElementById('currentSlideNum');
const progressBar = document.getElementById('progressBar');
const questionArea = document.getElementById('questionArea');
const quizResult = document.getElementById('quizResult');

let currentSlideIndex = 0;
let totalSlides = slides.length;

// Data Pertanyaan Kuis
const quizQuestions = [
    {
        question: "1. Tokoh yang memiliki watak buruk dan sering menentang tokoh utama disebut...",
        options: ["Protagonis", "Antagonis", "Tritagonis", "Figuran"],
        answer: 1 // Indeks jawaban benar
    },
    {
        question: "2. Unsur cerita rakyat yang menggambarkan lokasi tempat atau suasana kejadian dinamakan...",
        options: ["Alur", "Amanat", "Latar", "Tema"],
        answer: 2
    },
    {
        question: "3. Cerita rakyat yang diceritakan urut dari masa kini lurus hingga masa depan menggunakan alur...",
        options: ["Mundur", "Campuran", "Maju", "Flashback"],
        answer: 2
    }
];

// --- EVENT LISTENERS ---

// 1. Fungsi Login Masuk Materi
startBtn.addEventListener('click', () => {
    const name = studentNameInput.value.trim();
    const studentClass = studentClassInput.value.trim();

    if (name === "" || studentClass === "") {
        alert("Silakan isi nama dan kelas kamu terlebih dahulu ya! 😊");
        return;
    }

    // Tampilkan informasi profil siswa
    userNameDisplay.textContent = name;
    userClassDisplay.textContent = studentClass;

    // Pindah screen
    loginScreen.classList.add('hidden');
    slidesScreen.classList.remove('hidden');
    updateSlideView();
});

// 2. Navigasi Slide (Berikutnya / Sebelumnya)
nextBtn.addEventListener('click', () => {
    if (currentSlideIndex < totalSlides - 1) {
        currentSlideIndex++;
        updateSlideView();
    } else {
        alert("Materi sudah selesai! Silakan lanjut klik tombol 'Uji Kemampuan Kuis'.");
    }
});

prevBtn.addEventListener('click', () => {
    if (currentSlideIndex > 0) {
        currentSlideIndex--;
        updateSlideView();
    }
});

// 3. Tombol Menuju Kuis
toQuizBtn.addEventListener('click', () => {
    slidesScreen.classList.add('hidden');
    quizScreen.classList.remove('hidden');
    generateQuiz();
});

// 4. Tombol Kembali ke Materi dari Kuis
backToSlidesBtn.addEventListener('click', () => {
    quizScreen.classList.add('hidden');
    slidesScreen.classList.remove('hidden');
});

// 5. Tombol Keluar (Reset Aplikasi)
exitBtn.addEventListener('click', () => {
    if(confirm("Apakah kamu yakin ingin keluar?")) {
        slidesScreen.classList.add('hidden');
        quizScreen.classList.add('hidden');
        loginScreen.classList.remove('hidden');
        studentNameInput.value = "";
        studentClassInput.value = "";
        currentSlideIndex = 0;
    }
});

// 6. Fitur Narasi Suara (Text-To-Speech)
narrateBtn.addEventListener('click', () => {
    const activeSlide = document.querySelector('.slide.active');
    // Ambil semua teks dalam slide aktif
    const textToRead = activeSlide.innerText;

    // Batalkan narasi berjalan jika tombol ditekan ulang
    if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        narrateBtn.textContent = "🔊 Baca";
        return;
    }

    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = 'id-ID'; // Set bahasa Indonesia
    utterance.rate = 1.0; // Kecepatan normal

    utterance.onend = () => {
        narrateBtn.textContent = "🔊 Baca";
    };

    narrateBtn.textContent = "🛑 Berhenti";
    window.speechSynthesis.speak(utterance);
});


// --- FUNGSI UTILITAS ---

// Update Tampilan Slide & Progress Bar
function updateSlideView() {
    slides.forEach((slide, idx) => {
        if (idx === currentSlideIndex) {
            slide.classList.remove('hidden');
            slide.classList.add('active');
        } else {
            slide.classList.add('hidden');
            slide.classList.remove('active');
        }
    });

    // Update Nomor Halaman & Progress Bar
    currentSlideNum.textContent = currentSlideIndex + 1;
    const progressPercent = ((currentSlideIndex + 1) / totalSlides) * 100;
    progressBar.style.width = `${progressPercent}%`;

    // Berhentikan suara otomatis jika pindah slide
    if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        narrateBtn.textContent = "🔊 Baca";
    }
}

// Generate Struktur Soal Kuis ke HTML
function generateQuiz() {
    questionArea.innerHTML = ""; // Bersihkan kuis sebelumnya
    quizResult.classList.add('hidden');
    quizResult.innerHTML = "";

    quizQuestions.forEach((q, qIndex) => {
        const qBlock = document.createElement('div');
        qBlock.className = 'question-block';

        const qText = document.createElement('div');
        qText.className = 'question-text';
        qText.textContent = q.question;
        qBlock.appendChild(qText);

        const optionsList = document.createElement('div');
        optionsList.className = 'options-list';

        q.options.forEach((opt, oIndex) => {
            const label = document.createElement('label');
            label.className = 'option-label';

            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = `question${qIndex}`;
            radio.value = oIndex;

            const textSpan = document.createElement('span');
            textSpan.textContent = opt;

            label.appendChild(radio);
            label.appendChild(textSpan);
            optionsList.appendChild(label);
        });

        qBlock.appendChild(optionsList);
        questionArea.appendChild(qBlock);
    });
}

// Periksa Hasil Kuis & Hitung Skor nilai
submitQuizBtn.addEventListener('click', () => {
    let score = 0;
    let allAnswered = true;

    quizQuestions.forEach((q, qIndex) => {
        const selectedOpt = document.querySelector(`input[name="question${qIndex}"]:checked`);
        
        if (!selectedOpt) {
            allAnswered = false;
            return;
        }

        if (parseInt(selectedOpt.value) === q.answer) {
            score++;
        }
    });

    if (!allAnswered) {
        alert("Ups! Kamu belum menjawab semua pertanyaan kuis.");
        return;
    }

    // Kalkulasi nilai skala 100
    const finalScore = Math.round((score / quizQuestions.length) * 100);
    
    quizResult.classList.remove('hidden');
    quizResult.className = "result success";
    quizResult.innerHTML = `🎉 Selamat ${studentNameInput.value}! <br> Kamu berhasil menyelesaikan kuis dengan skor: <strong>${finalScore} / 100</strong>`;
    
    // Scroll otomatis ke bagian bawah melihat hasil skor nilai
    quizResult.scrollIntoView({ behavior: 'smooth' });
});