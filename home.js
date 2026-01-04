import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, doc, getDoc, updateDoc, arrayUnion } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAWI81lV2b6qrm_mQh1HmNe5iu07h491mM",
  authDomain: "nutrify-8b60d.firebaseapp.com",
  projectId: "nutrify-8b60d",
  storageBucket: "nutrify-8b60d.firebasestorage.app",
  messagingSenderId: "776638956026",
  appId: "1:776638956026:android:8caa5ff66e91238093a443"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let currentUser = null;
const APP_ID = "9177cc1c";
const APP_KEY = "9f153da4b14fc9ebdbbe7ff9c3d5e699";
let baseNutrientsPer100g = null;

onAuthStateChanged(auth, async (user) => {
  currentUser = user;
  if (user) {
    const docRef = doc(db, "users", user.uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      document.getElementById('userNameDisplay').innerText = docSnap.data().firstName || "User";
    } else {
      window.location.href = "index.html";
    }
  }
});

async function searchFood(query) {
  const url = `https://api.edamam.com/api/food-database/v2/parser?app_id=${APP_ID}&app_key=${APP_KEY}&ingr=${encodeURIComponent(query)}`;
  try {
    const response = await fetch(url);
    const data = await response.json();
    if (data.hints && data.hints.length > 0) {
      const food = data.hints[0].food;
      baseNutrientsPer100g = {
        name: food.label,
        calories: food.nutrients.ENERC_KCAL || 0,
        protein: food.nutrients.PROCNT || 0,
        carbs: food.nutrients.CHOCDF || 0,
        fats: food.nutrients.FAT || 0,
        fiber: food.nutrients.FIBTG || 0
      };
      document.querySelector('.results-container').style.display = 'block';  // Fixed selector
      updateByWeight(100);
    } else {
      alert('No food found. Try another search.');
    }
  } catch (error) {
    console.error(error);
    alert('Search failed. Check console for details.');
  }
}

function updateByWeight(grams) {
  if (!baseNutrientsPer100g) return;
  const factor = grams / 100;
  document.getElementById('foodName').innerText = baseNutrientsPer100g.name;
  document.getElementById('calories').innerText = Math.round(baseNutrientsPer100g.calories * factor);
  const values = document.querySelectorAll('.macro-item .value');
  values[0].innerText = (baseNutrientsPer100g.protein * factor).toFixed(1) + 'g'; // Protein
  values[1].innerText = (baseNutrientsPer100g.carbs * factor).toFixed(1) + 'g'; // Carbs
  values[2].innerText = (baseNutrientsPer100g.fats * factor).toFixed(1) + 'g'; // Fats
  document.getElementById('fiberValue').innerText = (baseNutrientsPer100g.fiber * factor).toFixed(1) + 'g';
}

document.addEventListener('DOMContentLoaded', () => {
  // Hide results initially
  const resultsSection = document.querySelector('.results-container');
  if (resultsSection) resultsSection.style.display = 'none';

  // Add to Log Button
  const addBtn = document.querySelector('.btn-add-global');
  if (addBtn) {
    addBtn.addEventListener('click', async () => {
      if (!baseNutrientsPer100g || !currentUser) return alert("Please search for a food first.");
      const values = document.querySelectorAll('.macro-item .value');
      const logEntry = {
        name: baseNutrientsPer100g.name,
        weight: document.getElementById('foodWeight').value + "g",
        calories: parseInt(document.getElementById('calories').innerText),
        protein: values[0].innerText.replace('g',''),
        carbs: values[1].innerText.replace('g',''),
        fats: values[2].innerText.replace('g',''),
        fiber: document.getElementById('fiberValue').innerText.replace('g',''),
        timestamp: Date.now(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: new Date().toISOString().split('T')[0]
      };
      try {
        const userRef = doc(db, "users", currentUser.uid);
        await updateDoc(userRef, { diaryLogs: arrayUnion(logEntry) });
        alert("Added to Diary!");
      } catch (e) {
        console.error("Error saving:", e);
      }
    });
  }

  // Search button and Enter key
  const searchBtn = document.getElementById('searchBtn');
  const foodInput = document.getElementById('foodInput');
  if (searchBtn) {
    searchBtn.addEventListener('click', () => {
      const query = foodInput.value.trim();
      if (query) searchFood(query);
    });
  }
  if (foodInput) {
    foodInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        const query = e.target.value.trim();
        if (query) searchFood(query);
      }
    });
  }

  // Weight input
  const foodWeight = document.getElementById('foodWeight');
  if (foodWeight) {
    foodWeight.oninput = (e) => updateByWeight(parseFloat(e.target.value) || 0);
  }

  // Logout
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.onclick = () => signOut(auth).then(() => window.location.href="index.html");
  }
});
// --- MOBILE MENU LOGIC ---
const menuToggle = document.getElementById('mobile-menu');
const navList = document.getElementById('nav-list');

if (menuToggle && navList) {
    menuToggle.addEventListener('click', () => {
        // Toggles the 'active' class which triggers CSS visibility
        menuToggle.classList.toggle('active');
        navList.classList.toggle('active');
    });
}

// Close menu when a link is clicked (improves mobile UX)
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        menuToggle.classList.remove('active');
        navList.classList.remove('active');
    });
});

                                        /* suggestion */

     // --- Inside your DOMContentLoaded listener in home.js ---

const foodInput = document.getElementById('foodInput');
const suggestionsBox = document.getElementById('suggestionsBox');

if (foodInput && suggestionsBox) {
    foodInput.addEventListener('input', async (e) => {
        const query = e.target.value.trim();
        
        if (query.length < 2) {
            suggestionsBox.style.display = 'none';
            return;
        }

        // Use the Edamam Auto-complete API
        const autoUrl = `https://api.edamam.com/auto-complete?app_id=${APP_ID}&app_key=${APP_KEY}&q=${encodeURIComponent(query)}`;

        try {
            const response = await fetch(autoUrl);
            const suggestions = await response.json();

            if (suggestions.length > 0) {
                suggestionsBox.innerHTML = suggestions
                    .map(item => `<div class="suggestion-item">${item}</div>`)
                    .join('');
                suggestionsBox.style.display = 'block';
            } else {
                suggestionsBox.style.display = 'none';
            }
        } catch (error) {
            console.error("Auto-complete error:", error);
        }
    });

    // Handle clicking on a suggestion
    suggestionsBox.addEventListener('click', (e) => {
        if (e.target.classList.contains('suggestion-item')) {
            foodInput.value = e.target.innerText;
            suggestionsBox.style.display = 'none';
            searchFood(foodInput.value); // Trigger search immediately
        }
    });

    // Close suggestions when clicking outside
    document.addEventListener('click', (e) => {
        if (!foodInput.contains(e.target) && !suggestionsBox.contains(e.target)) {
            suggestionsBox.style.display = 'none';
        }
    });
}                                   