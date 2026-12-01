import { isSocialMethod } from '../definition.js';
/** Reads the capabilities of a definition, without the social providers listed in `off`. */
export function authCapabilities(definition, off = []) {
    const methods = definition.methods;
    return {
        methods,
        social: methods.filter((method) => isSocialMethod(method) && !off.includes(method)),
        password: methods.includes('password'),
        magicLink: methods.includes('magicLink'),
        passkey: methods.includes('passkey'),
        workspaces: definition.workspaces !== undefined,
    };
}
//# sourceMappingURL=capabilities.js.map