import type {NextConfig} from 'next';
const config:NextConfig={experimental:{middlewareClientMaxBodySize:'27mb'},outputFileTracingRoot:process.cwd()+'/../..',serverExternalPackages:['@node-rs/argon2'],images:{unoptimized:true},async headers(){return [{source:'/:path*',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow, noarchive'},{key:'Cache-Control',value:'private, no-store'},{key:'X-Content-Type-Options',value:'nosniff'}]}];}};
export default config;
