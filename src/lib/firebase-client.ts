import { getApp, getApps, initializeApp } from "firebase/app";
import {GoogleAuthProvider,getAuth,inMemoryPersistence,setPersistence,signInWithPopup,signOut} from "firebase/auth";

export async function signInWithGoogle(){
  const app=getApps().length?getApp():initializeApp({
    apiKey:process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain:"evalagentproject.firebaseapp.com",projectId:"evalagentproject",
    storageBucket:"evalagentproject.firebasestorage.app",messagingSenderId:"708903208432",
    appId:"1:708903208432:web:f46b54c71f913692b50935"
  });
  const auth=getAuth(app);
  await setPersistence(auth,inMemoryPersistence);
  const {user}=await signInWithPopup(auth,new GoogleAuthProvider());
  try{
    return await user.getIdToken();
  } finally {
    await signOut(auth);
  }
}
