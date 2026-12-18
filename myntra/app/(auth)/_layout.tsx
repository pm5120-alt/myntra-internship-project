import { Stack } from 'expo-router';
import React from 'react';
import { usePalette } from '@/context/Personalization';
export default function AuthLayout() {
    const palette = usePalette();
    return (<Stack screenOptions={{
            headerStyle: { backgroundColor: palette.background },
            headerTintColor: palette.text,
            headerTitleStyle: { fontWeight: 'bold' },
        }}/>);
}
