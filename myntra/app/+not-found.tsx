import { usePalette, tokens } from '@/context/Personalization';
import { Link, Stack } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from '@/components/Primitives';
export default function NotFoundScreen() {
    const palette = usePalette();
    const styles = makeStyles(palette);
    return (<>
      <Stack.Screen options={{ title: 'Oops!' }}/>
      <View style={styles.container}>
        <Text style={styles.text}>This screen doesn't exist.</Text>
        <Link href="/" style={styles.link}>
          <Text>Go to home screen!</Text>
        </Link>
      </View>
    </>);
}
const makeStyles = (palette: typeof tokens.light) => StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    text: {
        fontSize: tokens.typography.title,
        fontWeight: 600,
    },
    link: {
        marginTop: 15,
        paddingVertical: 15,
    },
});
