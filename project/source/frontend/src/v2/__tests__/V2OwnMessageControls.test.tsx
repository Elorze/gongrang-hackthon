import '../test-support/native-dialog-environment';
import React from 'react';
import {render,screen,fireEvent,waitFor} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import V2MessageRow, {V2MessageView} from '../components/V2MessageRow';
import {AuthContext} from '../../context/AuthContext';
const message={id:'12',pod_id:'pod-1',user_id:'u1',message_type:'text',created_at:'2026-11-28T00:00:00Z',reactions:[],content:'Original [[upload:safe|file.txt|text/plain]]',thread_root_id:'8',user:{username:'alice'}};
const api:any={get:jest.fn(),post:jest.fn(),patch:jest.fn(),put:jest.fn(),del:jest.fn()};
test('delete requires confirmation and backend acknowledgement',async()=>{
 api.del.mockResolvedValue({msg:'Message deleted'});
 render(<MemoryRouter><V2MessageView viewerId="u1" api={api} message={message}/></MemoryRouter>);
 fireEvent.click(screen.getByRole('button',{name:'More'}));
 fireEvent.click(screen.getByRole('menuitem',{name:'Delete message'}));
 expect(api.del).not.toHaveBeenCalled();
 expect(screen.getByRole('dialog',{name:'Delete message'})).toHaveTextContent('Replies, attachments and task sources are not automatically deleted.');
 fireEvent.click(screen.getByRole('button',{name:'Confirm delete'}));
 await waitFor(()=>expect(api.del).toHaveBeenCalledWith('/api/messages/12'));
 await waitFor(()=>expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});

test('peer cannot see own-message mutation actions',()=>{
 render(<MemoryRouter><V2MessageView viewerId="u2" api={api} message={message}/></MemoryRouter>);
 fireEvent.click(screen.getByRole('button',{name:'More'}));
 expect(screen.queryByRole('menuitem',{name:'Edit message'})).not.toBeInTheDocument();
 expect(screen.queryByRole('menuitem',{name:'Delete message'})).not.toBeInTheDocument();
});

test('backend edit refusal retains draft, dialog and retry controls',async()=>{
 api.put.mockRejectedValue({response:{status:401}});
 render(<MemoryRouter><V2MessageView viewerId="u1" api={api} message={message}/></MemoryRouter>);
 fireEvent.click(screen.getByRole('button',{name:'More'}));fireEvent.click(screen.getByRole('menuitem',{name:'Edit message'}));
 fireEvent.change(screen.getByRole('textbox'),{target:{value:'Keep my draft'}});fireEvent.click(screen.getByRole('button',{name:'Save changes'}));
 expect(await screen.findByRole('alert')).toHaveTextContent('Change failed');
 expect(screen.getByRole('textbox')).toHaveValue('Keep my draft');
});

test('native wrapper uses immutable current user id, not username, for own controls',()=>{
 const auth:any={currentUser:{_id:'u1',username:'alice'},token:'qa-unit'};
 render(<AuthContext.Provider value={auth}><MemoryRouter><V2MessageRow message={message}/></MemoryRouter></AuthContext.Provider>);
 fireEvent.click(screen.getByRole('button',{name:'More'}));
 expect(screen.getByRole('menuitem',{name:'Edit message'})).toBeInTheDocument();
});
test('edit dialog restores focus to persistent More trigger after cancel',()=>{
 render(<MemoryRouter><V2MessageView viewerId="u1" api={api} message={message}/></MemoryRouter>);
 const trigger=screen.getByRole('button',{name:'More'});trigger.focus();fireEvent.click(trigger);
 const edit=screen.getByRole('menuitem',{name:'Edit message'});edit.focus();fireEvent.click(edit);
 fireEvent.click(screen.getByRole('button',{name:'Cancel'}));
 expect(trigger).toHaveFocus();
});
test.each(['', '   \n\t'])('delete accepts blank body %j after native confirmation', async content => {
 api.del.mockResolvedValue({msg:'Message deleted'});
 render(<MemoryRouter><V2MessageView viewerId="u1" api={api} message={{...message, content}}/></MemoryRouter>);
 fireEvent.click(screen.getByRole('button',{name:'More'}));
 fireEvent.click(screen.getByRole('menuitem',{name:'Delete message'}));
 fireEvent.click(screen.getByRole('button',{name:'Confirm delete'}));
 await waitFor(()=>expect(api.del).toHaveBeenCalledWith('/api/messages/12'));
 await waitFor(()=>expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});
test.each(['', '   \n\t'])('edit still rejects blank body %j including direct form submit', async content => {
 render(<MemoryRouter><V2MessageView viewerId="u1" api={api} message={message}/></MemoryRouter>);
 fireEvent.click(screen.getByRole('button',{name:'More'}));
 fireEvent.click(screen.getByRole('menuitem',{name:'Edit message'}));
 fireEvent.change(screen.getByRole('textbox'),{target:{value:content}});
 expect(screen.getByRole('button',{name:'Save changes'})).toBeDisabled();
 fireEvent.submit(screen.getByRole('dialog').querySelector('form')!);
 expect(api.put).not.toHaveBeenCalled();
 expect(screen.getByRole('dialog')).toBeInTheDocument();
});
beforeEach(()=>jest.clearAllMocks());
test('author edits exact raw message via native PG API without losing attachment or thread',async()=>{
 api.put.mockResolvedValue({...message,content:'Edited [[upload:safe|file.txt|text/plain]]'});
 render(<MemoryRouter><V2MessageView viewerId="u1" api={api} message={message}/></MemoryRouter>);
 fireEvent.click(screen.getByRole('button',{name:'More'}));
 fireEvent.click(screen.getByRole('menuitem',{name:'Edit message'}));
 const input=screen.getByRole('textbox',{name:'Message content'});
 expect(input).toHaveValue(message.content);
 fireEvent.change(input,{target:{value:'Edited [[upload:safe|file.txt|text/plain]]'}});
 fireEvent.click(screen.getByRole('button',{name:'Save changes'}));
 await waitFor(()=>expect(api.put).toHaveBeenCalledWith('/api/pg/messages/12',{content:'Edited [[upload:safe|file.txt|text/plain]]'}));
 await waitFor(()=>expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});
