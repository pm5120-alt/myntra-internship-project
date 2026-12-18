import React, { useEffect } from 'react';
import { AppState } from '@/components/Primitives';
import * as SecureStore from '@/utils/persistence';
import { useAuth } from '@/context/AuthContext';
import api from '@/utils/api';
import { invalidate } from '@/utils/events';
export default function LiveSync() { const { user } = useAuth(); useEffect(() => { if (!user)
    return; let stopped = false, timer: ReturnType<typeof setTimeout>, xhr: XMLHttpRequest; async function connect() { const token = await SecureStore.getItemAsync('authToken'); if (stopped || !token)
    return; xhr = new XMLHttpRequest(); xhr.open('GET', api.defaults.baseURL + '/sync'); xhr.setRequestHeader('Authorization', 'Bearer ' + token); let offset = 0, buffer = '';  xhr.onprogress = () => { const chunk = xhr.responseText.slice(offset); offset = xhr.responseText.length; buffer+=chunk;const frames=buffer.split('\n\n');buffer=frames.pop()||'';if(frames.some(frame=>frame.includes('event: change')))invalidate(); }; xhr.onloadend = () => { if (!stopped)
    timer = setTimeout(connect, 3000); }; xhr.send(); } connect(); const sub = AppState.addEventListener('change', state => { if (state === 'active')
    invalidate(); }); return () => { stopped = true; clearTimeout(timer); xhr?.abort(); sub.remove(); }; }, [user?._id]); return null; }
