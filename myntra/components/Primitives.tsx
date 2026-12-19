// Preserve React Native APIs while giving previously unstyled text/inputs theme defaults.
import React from 'react';
import * as Native from 'react-native';
import { catalogImages } from '@/utils/catalogImages';
import { usePalette, tokens } from '@/context/Personalization';
export { AppState, OpaqueColorValue, Platform, ScrollView, StyleProp, StyleSheet, Switch, TextProps, TouchableOpacity, View, ViewProps, ViewStyle, useWindowDimensions } from 'react-native';
export const Text = React.forwardRef<Native.Text, Native.TextProps>((props, ref) => { const p = usePalette(); return <Native.Text {...props} ref={ref} style={[{ color: p.text }, props.style]}/>; });
export const TextInput = React.forwardRef<Native.TextInput, Native.TextInputProps>((props, ref) => { const p = usePalette(); return <Native.TextInput placeholderTextColor={p.muted} selectionColor={p.accent} {...props} ref={ref} style={[{ color: p.text, borderColor: p.border, minHeight: 44 }, props.style]}/>; });
export function ActivityIndicator(props: Native.ActivityIndicatorProps) { const p = usePalette(); return <Native.ActivityIndicator color={p.accent} {...props}/>; }

export function Button({title,onPress,disabled,accessibilityLabel,testID}:Native.ButtonProps){const p=usePalette();return <Native.TouchableOpacity accessibilityRole="button" accessibilityLabel={accessibilityLabel||title} accessibilityState={{disabled:!!disabled}} testID={testID} disabled={disabled} onPress={onPress} style={{backgroundColor:p.accent,opacity:disabled?0.5:1,minHeight:44,justifyContent:'center',alignItems:'center',paddingHorizontal:14,paddingVertical:10,borderRadius:tokens.radius,marginVertical:4}}><Native.Text style={{color:p.onAccent,fontWeight:'600',fontSize:tokens.typography.body}}>{title}</Native.Text></Native.TouchableOpacity>;}

export const Image = React.forwardRef<Native.Image, Native.ImageProps>((props, ref) => {
    const palette = usePalette();
    const [failed, setFailed] = React.useState(false);
    const source = props.source;
    const uri = source && !Array.isArray(source) && typeof source === 'object' && 'uri' in source ? source.uri : undefined;
    const resolved = uri && catalogImages[uri] ? catalogImages[uri] : source;
    React.useEffect(() => setFailed(false), [uri, source && typeof source === 'number' ? source : undefined]);
    if (!resolved || failed) return <Native.View accessibilityRole="image" accessibilityLabel={props.accessibilityLabel || 'Image unavailable'} style={[props.style, {backgroundColor: palette.surface, justifyContent: 'center', alignItems: 'center'}]}><Native.Text style={{color: palette.muted, fontSize: tokens.typography.caption, textAlign: 'center'}}>Image unavailable</Native.Text></Native.View>;
    return <Native.Image {...props} ref={ref} source={resolved} onError={event => {setFailed(true); props.onError?.(event);}}/>;
});
