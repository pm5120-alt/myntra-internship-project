// Preserve React Native APIs while giving previously unstyled text/inputs theme defaults.
import React from 'react';
import * as Native from 'react-native';
import { usePalette } from '@/context/Personalization';
export { AppState, OpaqueColorValue, Platform, ScrollView, StyleProp, StyleSheet, Switch, TextProps, TouchableOpacity, View, ViewProps, ViewStyle, useWindowDimensions } from 'react-native';
export const Text = React.forwardRef<Native.Text, Native.TextProps>((props, ref) => { const p = usePalette(); return <Native.Text {...props} ref={ref} style={[{ color: p.text }, props.style]}/>; });
export const TextInput = React.forwardRef<Native.TextInput, Native.TextInputProps>((props, ref) => { const p = usePalette(); return <Native.TextInput placeholderTextColor={p.muted} selectionColor={p.accent} {...props} ref={ref} style={[{ color: p.text, borderColor: p.border, minHeight: 44 }, props.style]}/>; });
export function ActivityIndicator(props: Native.ActivityIndicatorProps) { const p = usePalette(); return <Native.ActivityIndicator color={p.accent} {...props}/>; }

export function Button({title,onPress,disabled,accessibilityLabel,testID}:Native.ButtonProps){const p=usePalette();return <Native.TouchableOpacity accessibilityRole="button" accessibilityLabel={accessibilityLabel||title} accessibilityState={{disabled:!!disabled}} testID={testID} disabled={disabled} onPress={onPress} style={{backgroundColor:p.accent,opacity:disabled?0.5:1,minHeight:44,justifyContent:'center',alignItems:'center',paddingHorizontal:14,paddingVertical:10,borderRadius:6,marginVertical:4}}><Native.Text style={{color:p.onAccent,fontWeight:'600'}}>{title}</Native.Text></Native.TouchableOpacity>;}

export const Image=React.forwardRef<Native.Image,Native.ImageProps>((props,ref)=>{const [failed,setFailed]=React.useState(false); const source=props.source; React.useEffect(()=>setFailed(false),[source&&typeof source==='object'&&!Array.isArray(source)&&'uri' in source?source.uri:source]);const uri=source&&!Array.isArray(source)&&typeof source==='object'?'uri' in source?source.uri:undefined:undefined;const fallback=!source||(typeof source==='object'&&!Array.isArray(source)&&!uri);return <Native.Image {...props} ref={ref} source={fallback||failed?require('../assets/images/myntra.jpg'):source} onError={event=>{setFailed(true);props.onError?.(event);}}/>;});
