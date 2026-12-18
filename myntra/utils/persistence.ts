import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import {Platform} from 'react-native';
// Preferences/history use required AsyncStorage. Native authentication remains in SecureStore.
export async function getItemAsync(key:string):Promise<string|null>{return key==='authToken'&&Platform.OS!=='web'?SecureStore.getItemAsync(key):AsyncStorage.getItem(key);}
export async function setItemAsync(key:string,value:string):Promise<void>{if(key==='authToken'&&Platform.OS!=='web')await SecureStore.setItemAsync(key,value);else await AsyncStorage.setItem(key,value);}
export async function deleteItemAsync(key:string):Promise<void>{if(key==='authToken'&&Platform.OS!=='web')await SecureStore.deleteItemAsync(key);else await AsyncStorage.removeItem(key);}
