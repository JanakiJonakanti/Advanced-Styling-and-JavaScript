// =======================================================
// Frontend Skills Lab JavaScript
// Includes: quiz state, carousel state, and API fetching.
// =======================================================

const quizQuestions = [
  {
    question: "What does a CSS media query help you do?",
    answers: [
      "Store user passwords",
      "Apply styles based on screen size or device features",
      "Compress image files",
      "Create a database table"
    ],
    correctIndex: 1,
    explanation: "Media queries let CSS respond to viewport width, device type, orientation, and more."
  },
  {
    question: "Which JavaScript method is commonly used to request API data?",
    answers: ["fetch()", "querySelectorAll()", "parseInt()", "setInterval()"],
    correctIndex: 0,
    explanation: "fetch() makes HTTP requests and returns a Promise for the response."
  },
  {
    question: "Which CSS layout tool is best for two-dimensional page layouts?",
    answers: ["CSS Grid", "alert()", "localStorage", "JSON"],
    correctIndex: 0,
    explanation: "CSS Grid controls rows and columns, making it ideal for two-dimensional layouts."
  },
  {
    question: "Why should interactive buttons include clear labels or aria-labels?",
    answers: [
      "To make them harder to click",
      "To improve accessibility for assistive technology",
      "To disable keyboard navigation",
      "To remove focus styles"
    ],
    correctIndex: 1,
    explanation: "Accessible labels help screen reader users understand what each control does."
  }
];

let currentQuestionIndex = 0;
let score = 0;
let hasAnswered = false;

const questionCount = document.getElementById("question-count");
const scoreEl = document.getElementById("score");
const questionText = document.getElementById("question-text");
const answerList = document.getElementById("answer-list");
const feedback = document.getElementById("feedback");
const nextQuestionBtn = document.getElementById("next-question");
const restartQuizBtn = document.getElementById("restart-quiz");

function renderQuizQuestion() {
  const currentQuestion = quizQuestions[currentQuestionIndex];
  hasAnswered = false;

  questionCount.textContent = `Question ${currentQuestionIndex + 1} of ${quizQuestions.length}`;
  scoreEl.textContent = `Score: ${score}`;
  questionText.textContent = currentQuestion.question;
  feedback.textContent = "";
  nextQuestionBtn.disabled = true;
  nextQuestionBtn.textContent = currentQuestionIndex === quizQuestions.length - 1 ? "Finish quiz" : "Next question";

  answerList.innerHTML = "";

  currentQuestion.answers.forEach((answer, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "answer-button";
    button.textContent = answer;
    button.addEventListener("click", () => chooseAnswer(index));
    answerList.appendChild(button);
  });
}

function chooseAnswer(selectedIndex) {
  if (hasAnswered) return;

  hasAnswered = true;
  const currentQuestion = quizQuestions[currentQuestionIndex];
  const answerButtons = answerList.querySelectorAll(".answer-button");

  answerButtons.forEach((button, index) => {
    button.disabled = true;
    if (index === currentQuestion.correctIndex) {
      button.classList.add("correct");
    }
    if (index === selectedIndex && index !== currentQuestion.correctIndex) {
      button.classList.add("incorrect");
    }
  });

  if (selectedIndex === currentQuestion.correctIndex) {
    score += 1;
    feedback.textContent = `Correct! ${currentQuestion.explanation}`;
  } else {
    feedback.textContent = `Not quite. ${currentQuestion.explanation}`;
  }

  scoreEl.textContent = `Score: ${score}`;
  nextQuestionBtn.disabled = false;
}

function goToNextQuestion() {
  if (!hasAnswered) return;

  if (currentQuestionIndex < quizQuestions.length - 1) {
    currentQuestionIndex += 1;
    renderQuizQuestion();
    return;
  }

  questionText.textContent = `Quiz complete! Final score: ${score}/${quizQuestions.length}`;
  answerList.innerHTML = "";
  feedback.textContent = score === quizQuestions.length
    ? "Perfect score. Great work!"
    : "Review the explanations and try again to improve your score.";
  nextQuestionBtn.disabled = true;
}

function restartQuiz() {
  currentQuestionIndex = 0;
  score = 0;
  renderQuizQuestion();
}

nextQuestionBtn.addEventListener("click", goToNextQuestion);
restartQuizBtn.addEventListener("click", restartQuiz);
renderQuizQuestion();

// =======================================================
// Carousel
// =======================================================

const carousel = document.querySelector(".carousel");
const slides = Array.from(document.querySelectorAll(".slide"));
const prevSlideBtn = document.getElementById("prev-slide");
const nextSlideBtn = document.getElementById("next-slide");
const dotsContainer = document.getElementById("carousel-dots");
let activeSlideIndex = 0;
let carouselTimer;

function renderCarousel() {
  slides.forEach((slide, index) => {
    slide.classList.toggle("active", index === activeSlideIndex);
  });

  const dots = dotsContainer.querySelectorAll(".dot");
  dots.forEach((dot, index) => {
    dot.classList.toggle("active", index === activeSlideIndex);
    dot.setAttribute("aria-pressed", String(index === activeSlideIndex));
  });
}

function setSlide(index) {
  activeSlideIndex = (index + slides.length) % slides.length;
  renderCarousel();
}

function nextSlide() {
  setSlide(activeSlideIndex + 1);
}

function prevSlide() {
  setSlide(activeSlideIndex - 1);
}

function startCarouselTimer() {
  carouselTimer = window.setInterval(nextSlide, 4500);
}

function stopCarouselTimer() {
  window.clearInterval(carouselTimer);
}

slides.forEach((_, index) => {
  const dot = document.createElement("button");
  dot.type = "button";
  dot.className = "dot";
  dot.setAttribute("aria-label", `Go to slide ${index + 1}`);
  dot.addEventListener("click", () => setSlide(index));
  dotsContainer.appendChild(dot);
});

prevSlideBtn.addEventListener("click", prevSlide);
nextSlideBtn.addEventListener("click", nextSlide);
carousel.addEventListener("mouseenter", stopCarouselTimer);
carousel.addEventListener("mouseleave", startCarouselTimer);
renderCarousel();
startCarouselTimer();

// =======================================================
// Weather API fetch using Open-Meteo
// =======================================================

const weatherForm = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const weatherResult = document.getElementById("weather-result");

const weatherDescriptions = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  71: "Slight snow",
  73: "Moderate snow",
  75: "Heavy snow",
  80: "Rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",
  95: "Thunderstorm"
};

async function fetchWeather(city) {
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const geoResponse = await fetch(geoUrl);

  if (!geoResponse.ok) {
    throw new Error("Could not reach the geocoding API.");
  }

  const geoData = await geoResponse.json();
  const location = geoData.results?.[0];

  if (!location) {
    throw new Error("No matching city found. Try another city name.");
  }

  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,wind_speed_10m,weather_code&timezone=auto`;
  const weatherResponse = await fetch(weatherUrl);

  if (!weatherResponse.ok) {
    throw new Error("Could not reach the weather API.");
  }

  const weatherData = await weatherResponse.json();
  return { location, current: weatherData.current };
}

function renderWeather({ location, current }) {
  const description = weatherDescriptions[current.weather_code] || "Weather code unavailable";

  weatherResult.innerHTML = `
    <strong>${location.name}, ${location.country}</strong>
    <div class="weather-stats">
      <div class="weather-stat">
        <span>Temperature</span>
        <strong>${Math.round(current.temperature_2m)}°C</strong>
      </div>
      <div class="weather-stat">
        <span>Wind speed</span>
        <strong>${Math.round(current.wind_speed_10m)} km/h</strong>
      </div>
      <div class="weather-stat">
        <span>Condition</span>
        <strong>${description}</strong>
      </div>
    </div>
  `;
}

weatherForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();

  if (!city) return;

  weatherResult.textContent = "Loading weather data...";

  try {
    const weather = await fetchWeather(city);
    renderWeather(weather);
  } catch (error) {
    weatherResult.textContent = error.message;
  }
});

// Load a default city on first open.
weatherForm.dispatchEvent(new Event("submit"));
