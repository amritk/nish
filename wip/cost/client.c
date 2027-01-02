// Closed-loop keep-alive client: client PORT PATH CONNS REQUESTS PID
// Prints: ok bad  server CPU us/request  p50 p99 (us)  requests/s  server RSS growth and peak (KiB)
#include <arpa/inet.h>
#include <poll.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <netinet/tcp.h>
#include <sys/socket.h>
#include <time.h>
#include <unistd.h>
static double now(void){struct timespec t;clock_gettime(CLOCK_MONOTONIC,&t);return t.tv_sec*1e6+t.tv_nsec/1e3;}
// schedstat holds CPU time in ns; /proc/pid/stat only has 10 ms ticks.
static double cpu(int pid){char p[64];double v=0;snprintf(p,64,"/proc/%d/schedstat",pid);FILE*f=fopen(p,"r");if(f){if(fscanf(f,"%lf",&v)!=1)v=0;fclose(f);}return v/1e3;}
static long mem(int pid,const char*key){char p[64],l[256];long v=0;snprintf(p,64,"/proc/%d/status",pid);FILE*f=fopen(p,"r");while(f&&fgets(l,256,f))if(!strncmp(l,key,strlen(key)))v=atol(l+strlen(key)+1);if(f)fclose(f);return v;}
static int cmp(const void*a,const void*b){double x=*(double*)a,y=*(double*)b;return (x>y)-(x<y);}
int main(int c,char**v){
  if(c!=6)return 2;
  int port=atoi(v[1]),n=atoi(v[3]),total=atoi(v[4]),pid=atoi(v[5]);
  struct pollfd*p=calloc(n,sizeof*p);double*at=calloc(n,sizeof*at),*lat=calloc(total,sizeof*lat);
  char**buf=calloc(n,sizeof*buf);int*got=calloc(n,sizeof*got);char req[256];
  int rl=snprintf(req,256,"GET %s HTTP/1.1\r\nHost: a\r\n\r\n",v[2]);
  struct sockaddr_in a={.sin_family=AF_INET,.sin_port=htons(port)};a.sin_addr.s_addr=htonl(INADDR_LOOPBACK);
  for(int i=0;i<n;i++){int one=1;p[i].fd=socket(AF_INET,SOCK_STREAM,0);p[i].events=POLLIN;buf[i]=malloc(1<<18);
    if(connect(p[i].fd,(void*)&a,sizeof a)){perror("connect");return 1;}setsockopt(p[i].fd,IPPROTO_TCP,TCP_NODELAY,&one,sizeof one);}
  long m0=mem(pid,"VmRSS");double c0=cpu(pid),t0=now();int sent=0,done=0,ok=0;
  for(int i=0;i<n&&sent<total;i++){at[i]=now();if(write(p[i].fd,req,rl)!=rl)return 1;sent++;}
  while(done<total){
    if(poll(p,n,5000)<=0){fprintf(stderr,"stalled at %d\n",done);return 1;}
    for(int i=0;i<n;i++)if(p[i].revents){
      int k=read(p[i].fd,buf[i]+got[i],(1<<18)-1-got[i]);if(k<=0){fprintf(stderr,"closed at %d\n",done);return 1;}
      got[i]+=k;buf[i][got[i]]=0;char*e=strstr(buf[i],"\r\n\r\n");if(!e)continue;
      char*h=strcasestr(buf[i],"content-length:");int len=h&&h<e?atoi(h+15):0;
      if(got[i]<e+4-buf[i]+len)continue;
      lat[done++]=now()-at[i];ok+=!strncmp(buf[i],"HTTP/1.1 200",12)&&len>0;got[i]=0;
      if(sent<total){at[i]=now();if(write(p[i].fd,req,rl)!=rl)return 1;sent++;}
    }}
  double t=now()-t0,u=cpu(pid)-c0;qsort(lat,total,sizeof*lat,cmp);
  printf("%d %d %.3f %.1f %.1f %.0f %ld %ld\n",ok,total-ok,u/total,lat[total/2],lat[(int)(total*0.99)],total/t*1e6,mem(pid,"VmRSS")-m0,mem(pid,"VmHWM"));
}
