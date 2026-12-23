{const lc=loadClip;loadClip=function(name,vv){if(/^s_/.test(name))return Promise.resolve(null);return lc(name,vv)}}
