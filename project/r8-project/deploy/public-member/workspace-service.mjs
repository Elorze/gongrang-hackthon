import * as native from './workspace-ui.mjs';
import {enhanceWorkspace,serviceCSS} from './service-layout.mjs';
import {cases,capabilities} from './service-data.mjs';
export const client=native.client,workspaceScriptSource=native.workspaceScriptSource;
export const workspaceCSS=native.workspaceCSS+'\n'+serviceCSS;
export function workspaceMarkup(rows,signed,authHome=false,people,slice,section){
 const html=native.workspaceMarkup(rows,signed,authHome,people,slice,section);
 return enhanceWorkspace(html,{signed,section,tasks:slice?.tasks||[],cases,capabilities});
}
export function renderWorkspace(rows,signed,authHome=false,people,slice){
 const html=native.renderWorkspace(rows,signed,authHome,people,slice);
 return html.replace('</style>',serviceCSS+'</style>');
}
