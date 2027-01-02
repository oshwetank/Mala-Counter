# Meta omniASR CTC 300M (Apache-2.0) in transformers' wav2vec2: an ear that did not make the voice
import torch,re,numpy as np,soundfile as sf,sentencepiece as spm,scipy.signal as sg
from transformers import Wav2Vec2Config,Wav2Vec2ForCTC
torch.set_num_threads(2)
import os; D=os.path.dirname(os.path.abspath(__file__))+'/models/omni/'
MAP=[(r'encoder_frontend\.feature_extractor\.layers\.(\d+)\.conv','wav2vec2.feature_extractor.conv_layers.\\1.conv'),(r'encoder_frontend\.feature_extractor\.layers\.(\d+)\.layer_norm','wav2vec2.feature_extractor.conv_layers.\\1.layer_norm'),(r'encoder_frontend\.post_extract_layer_norm','wav2vec2.feature_projection.layer_norm'),(r'encoder_frontend\.model_dim_proj','wav2vec2.feature_projection.projection'),
 (r'encoder_frontend\.pos_encoder\.conv\.weight_g','wav2vec2.encoder.pos_conv_embed.conv.parametrizations.weight.original0'),(r'encoder_frontend\.pos_encoder\.conv\.weight_v','wav2vec2.encoder.pos_conv_embed.conv.parametrizations.weight.original1'),(r'encoder_frontend\.pos_encoder\.conv\.bias','wav2vec2.encoder.pos_conv_embed.conv.bias'),
 (r'encoder\.layers\.(\d+)\.self_attn_layer_norm','wav2vec2.encoder.layers.\\1.layer_norm'),(r'encoder\.layers\.(\d+)\.self_attn\.output_proj','wav2vec2.encoder.layers.\\1.attention.out_proj'),(r'encoder\.layers\.(\d+)\.self_attn','wav2vec2.encoder.layers.\\1.attention'),(r'encoder\.layers\.(\d+)\.ffn_layer_norm','wav2vec2.encoder.layers.\\1.final_layer_norm'),(r'encoder\.layers\.(\d+)\.ffn\.inner_proj','wav2vec2.encoder.layers.\\1.feed_forward.intermediate_dense'),(r'encoder\.layers\.(\d+)\.ffn\.output_proj','wav2vec2.encoder.layers.\\1.feed_forward.output_dense'),(r'encoder\.layer_norm','wav2vec2.encoder.layer_norm'),(r'final_proj','lm_head')]
def make():
    s=torch.load(D+'omniASR-CTC-300M.pt',map_location='cpu',weights_only=True,mmap=True)['model']; o={}
    for k,v in s.items():
        for a,b in MAP:
            if re.match(a,k): o[re.sub('^'+a,b,k)]=v.float(); break
        else: print('left',k)
    c=Wav2Vec2Config(vocab_size=9812,hidden_size=1024,num_hidden_layers=24,num_attention_heads=16,intermediate_size=4096,feat_extract_norm='layer',do_stable_layer_norm=True,conv_bias=True,num_conv_pos_embeddings=128,num_conv_pos_embedding_groups=16,pad_token_id=1)
    m=Wav2Vec2ForCTC(c).eval(); r=m.load_state_dict(o,strict=False); print('missing',r.missing_keys[:5],'extra',r.unexpected_keys[:5]); return m
class Asr:
    def __init__(s): s.m=make(); s.sp=spm.SentencePieceProcessor(D+'omniASR_tokenizer.model')
    @torch.inference_mode()
    def __call__(s,x,sr):
        x=sg.resample_poly(x,16000,sr).astype(np.float32); x=(x-x.mean())/(x.std()+1e-6)
        a=s.m(torch.from_numpy(x)[None]).logits[0].argmax(-1).tolist(); o=[v for i,v in enumerate(a) if i==0 or v!=a[i-1]]; return s.sp.decode([v for v in o if v>3])
if __name__=='__main__':
    import json,time; L=json.load(open('vo/m/list.json')); A=Asr(); t=time.time()
    for k in list(L)[:12]: x,sr=sf.read(f'vo/m/{k}.0.wav'); print(L[k][1][:60],'|',A(x,sr),'|',round(len(x)/sr,1))
    print(round(time.time()-t,1),'s')
