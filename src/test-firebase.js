// src/test-firebase.js
import { db, auth } from './firebase/config';
import { collection, getDocs } from 'firebase/firestore';

export const testFirebaseConnection = async () => {
  console.log('🔥 Testando conexão com Firebase...');
  
  try {
    // Testar Firestore
    const querySnapshot = await getDocs(collection(db, 'services'));
    console.log('✅ Firestore conectado! Serviços encontrados:', querySnapshot.size);
    
    querySnapshot.forEach((doc) => {
      console.log('📋 Serviço:', doc.id, '=>', doc.data());
    });
    
    // Testar Auth
    console.log('✅ Firebase Auth configurado:', auth.app.name);
    
    return { success: true, services: querySnapshot.size };
  } catch (error) {
    console.error('❌ Erro ao conectar com Firebase:', error);
    return { success: false, error: error.message };
  }
};