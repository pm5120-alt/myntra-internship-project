import React from 'react';import renderer,{act} from 'react-test-renderer';import AsyncStorage from '@react-native-async-storage/async-storage';import {Personalization,usePersonalization} from '@/context/Personalization';import api from '@/utils/api';
let mockUser: {_id:string}|null=null;
jest.mock('@/context/AuthContext',()=>({useAuth:()=>({user:mockUser})}));jest.mock('@/utils/api',()=>({__esModule:true,default:{get:jest.fn(),patch:jest.fn()}}));
let state:ReturnType<typeof usePersonalization>;function Probe(){state=usePersonalization();return <>{state.mode}:{state.scheme}</>;}
it('persists manual theme in AsyncStorage and restores on remount',async()=>{await AsyncStorage.clear();let tree:renderer.ReactTestRenderer;await act(async()=>{tree=renderer.create(<Personalization><Probe/></Personalization>);});expect(state!.mode).toBe('system');await act(async()=>{await state!.setMode('dark');});expect(state!.scheme).toBe('dark');expect(await AsyncStorage.getItem('theme.anonymous')).toBe('dark');await act(async()=>{tree!.unmount();});await act(async()=>{tree=renderer.create(<Personalization><Probe/></Personalization>);});expect(state!.mode).toBe('dark');await act(async()=>tree!.unmount());expect(api.patch).not.toHaveBeenCalled();});

it('semantic text and action colors maintain WCAG AA contrast in both palettes',()=>{
  const {tokens}=require('@/context/Personalization');
  function lum(hex:string){const rgb=hex.slice(1).match(/../g)!.map(v=>parseInt(v,16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);return 0.2126*rgb[0]+0.7152*rgb[1]+0.0722*rgb[2];}
  function ratio(a:string,b:string){const x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}
  for(const palette of [tokens.light,tokens.dark]){
    for(const surface of [palette.background,palette.surface]){expect(ratio(palette.text,surface)).toBeGreaterThanOrEqual(4.5);expect(ratio(palette.muted,surface)).toBeGreaterThanOrEqual(4.5);expect(ratio(palette.accent,surface)).toBeGreaterThanOrEqual(4.5);}
    expect(ratio(palette.onAccent,palette.accent)).toBeGreaterThanOrEqual(4.5);
  }
});


it('does not let a stale server refresh overwrite a newly selected theme',async()=>{
  mockUser={_id:'account-test'};
  let finish!: (value:any)=>void;
  (api.get as jest.Mock).mockImplementationOnce(()=>new Promise(resolve=>{finish=resolve;}));
  (api.patch as jest.Mock).mockResolvedValueOnce({data:{theme:'dark'}});
  let tree:renderer.ReactTestRenderer;
  await act(async()=>{tree=renderer.create(<Personalization><Probe/></Personalization>);});
  await act(async()=>{await state!.setMode('dark');});
  await act(async()=>{finish({data:{theme:'system'}});});
  expect(state!.mode).toBe('dark');
  expect(api.patch).toHaveBeenLastCalledWith('/activity',{theme:'dark'});
  await act(async()=>tree!.unmount());
  mockUser=null;
});
