import base from '../../next.config';
export default {...base,experimental:{...base.experimental,middlewareClientMaxBodySize:'1mb'},outputFileTracingRoot:process.cwd()+'/../..'};
