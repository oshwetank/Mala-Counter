#ifndef EAR_H
#define EAR_H
#define EAR_MAX 400                    /* sounds in one mantra */
#define EAR_WAYS 4                     /* ways of saying the same mantra */
#ifdef __cplusplus
extern "C" {
#endif
int ear_load(const unsigned char *bytes, int n);                                   /* ear.bin; 1 = ready */
void ear_reset(void);                                                              /* a new sitting: forgets the sound of the room */
void ear_again(void);                                                              /* the count begins anew, the room is known */
void ear_clear(void);                                                              /* no mantra */
int ear_add(const unsigned char *sounds, const unsigned char *may_lack, int n);    /* one way of saying it */
void ear_strict(float x);                                                          /* 1 = usual; less = stricter */
int ear_hear(const short *pcm16k, int n);                                          /* answers how many mantras ended just now */
float ear_level(void);                                                             /* loudness now, natural log of amplitude */
int ear_sounds(unsigned char *out, int max);                                       /* the sounds heard since the last call: for a mantra of one's own */
int ear_ended(void);                                                               /* when the last one counted ended, in steps of 20 ms */
int ear_time(void);
#ifdef __cplusplus
}
#endif
#endif
