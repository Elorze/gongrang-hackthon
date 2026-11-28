import React from 'react';
import {render,screen,waitFor} from '@testing-library/react';
import axios from '../../utils/axiosConfig';
import V2OAuthButtons from '../components/V2OAuthButtons';
import i18n,{i18nReady} from '../../i18n';
jest.mock('../../utils/axiosConfig',()=>({__esModule:true,default:{get:jest.fn()}}));
const originalFetch=global.fetch;
beforeAll(async()=>{await i18nReady;await i18n.changeLanguage('zh-CN');});
afterEach(()=>{jest.clearAllMocks();global.fetch=originalFetch;});
test('native Semi readiness exposes its real same-origin start without pretending it is upstream OAuth',async()=>{
 (axios.get as jest.Mock).mockResolvedValue({data:{providers:[]}});
 global.fetch=jest.fn().mockResolvedValue({status:204});
 render(<V2OAuthButtons/>);
 expect(await screen.findByRole('link',{name:'使用 Semi 登录'})).toHaveAttribute('href','/api/auth/semi/start');
 expect(global.fetch).toHaveBeenCalledWith('/api/auth/semi/available',{credentials:'same-origin'});
});
test('an unconfigured or unavailable bridge never displays a dead Semi link',async()=>{
 (axios.get as jest.Mock).mockResolvedValue({data:{providers:[]}});
 global.fetch=jest.fn().mockRejectedValue(new Error('unconfigured'));
 render(<V2OAuthButtons/>);await waitFor(()=>expect(global.fetch).toHaveBeenCalledWith('/api/auth/semi/available',{credentials:'same-origin'}));
 expect(screen.queryByRole('link',{name:'使用 Semi 登录'})).toBeNull();
});
