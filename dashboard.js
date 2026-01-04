import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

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

onAuthStateChanged(auth, async (user) => {
    if (user) {
        // User is signed in, fetch data from Firestore
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            
            // Populate the UI with saved data
            document.getElementById('welcomeName').innerText = `${data.firstName} ${data.lastName}`;
            document.getElementById('userEmail').innerText = user.email;
            document.getElementById('displayAge').innerText = data.age || "N/A";
            document.getElementById('displayGender').innerText = data.gender || "N/A";
            document.getElementById('displayHeight').innerText = data.height || "--";
            document.getElementById('displayWeight').innerText = data.weight || "--";
        } else {
            // No profile found, redirect to complete profile
            window.location.href = "profile.html";
        }
    } else {
        // No user is signed in, redirect to login
        window.location.href = "index.html";
    }
});

// Logout functionality
document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    signOut(auth).then(() => {
        window.location.href = "index.html";
    });
});