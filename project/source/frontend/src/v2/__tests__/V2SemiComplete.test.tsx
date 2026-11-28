import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import V2SemiComplete from '../components/V2SemiComplete';
import axios from '../../utils/axiosConfig';
beforeEach(()=>jest.clearAllMocks());
test.each(['garden-reply','garden-claim'])('returns to review %s before entering the pod',async intent=>{
 const data = process.env.GUEST_ROUNDTRIP_TEST ? JSON.parse(require('child_process').execFileSync(process.execPath,[process.env.GUEST_ROUNDTRIP_TEST,intent],{encoding:'utf8'})) : {token:'fixture',next:'/v2/pods/0123456789abcdef01234567',intent};
 (axios.post as jest.Mock).mockResolvedValue({data});
 render(<MemoryRouter initialEntries={['/v2/semi/complete']}><Routes><Route path='/v2/semi/complete' element={<V2SemiComplete/>}/><Route path='/v2/pods/:id' element={<p>Isolated test space</p>}/></Routes></MemoryRouter>);
 expect(await screen.findByRole('heading',{name:intent==='garden-reply'?'回复 · 阳台种植':'认领 · 阳台种植'})).toBeTruthy();
 fireEvent.click(screen.getByRole('button',{name:'进入社区'}));
 await screen.findByText('Isolated test space');
 expect(axios.post).toHaveBeenCalledTimes(1);
});
const mockSignIn = jest.fn();
jest.mock('../../context/AuthContext',()=>({useAuth:()=>({signInWithToken:mockSignIn})}));
jest.mock('../../utils/axiosConfig',()=>({__esModule:true,default:{post:jest.fn()}}));
test('cookie-bound exchange signs in once and enters server-selected test space without URL token',async()=>{
 (axios.post as jest.Mock).mockResolvedValue({data:{token:'fixture',next:'/v2/pods/0123456789abcdef01234567'}});
 render(<MemoryRouter initialEntries={['/v2/semi/complete?next=https://evil.invalid&sub=forged']}><Routes><Route path='/v2/semi/complete' element={<V2SemiComplete/>}/><Route path='/v2/pods/:id' element={<p>Isolated test space</p>}/></Routes></MemoryRouter>);
 await screen.findByText('Isolated test space');
 expect(axios.post).toHaveBeenCalledTimes(1);
 expect(axios.post).toHaveBeenCalledWith('/api/auth/semi/exchange',{}, {withCredentials:true});
 expect(mockSignIn).toHaveBeenCalledWith('fixture');
});
