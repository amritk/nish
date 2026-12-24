// The key and signature mldsa65-verify checks, which Nish cannot make: std/crypto/mldsa
// verifies and does not sign. The key is generated from the kernel's 32-byte key
// input, and the signature is the deterministic one of its untweaked 64-byte
// message under an empty context, both in unpadded base64url. The Go and Rust
// twins make the two from the same inputs and every twin folds them, so a byte
// that is wrong here prints another checksum. README.md says how to make them.

/** The 1,952-byte public key. */
export const samplePublicKey = (): string =>
  "HvJjPtZvm1XmjFYtLFnp8jTV6IV6YvTnpxBqRxobGuZc7hUTYJX1Tz8M2ZxgxDgmHJzJ7XRdQxD9Pb4ABKme42fB" +
  "8R9EFFxr35CXsUNQq_H1_P2EPOmdumzubSBPLANw16f3VSOOrtVFMWuk5O3oOsZCGLXbkKIwJ9PztRxAFyumD-GS" +
  "1_D3gYXYVRFL0k0U61719_JREC7vQstHuHP8nReQI7CNmL7MYPGc18ZZ5OoDto4GGlqejI7DOzNSZSS50FNRZHZC" +
  "YnQOPo9r4dzkz7CMclRbU77SI0MNZ6r-hKYtEBHyLDwZt2cdxi6lrpQdPN8bfzHzUHT7Spc8XLAlbuP5yJscuKWX" +
  "Ei0E60Jjp7ef5S4lVkyKmYO_RklVybKe-p23dhdks2CjeOXgKbUKZ4UpoNMKTrgQnsyCLTUzfFqmqU4k-FglPMdb" +
  "Ixr8H10AAhtSFyxN6GRQPiFlQNZA99YiHarmQNEMdnvkH2VsbbJFdbqK2fAAfROrWQDzORvKCCv8Aw7ODoZtuDGU" +
  "dgsEHKT3XcmsJCihDtU1IMC9jTaQKTIrdaIIMg3OaAZwJ4kCkrJpY_clsi3K8uQwhe7a1IbmhXaMG_5-FVMbIxIc" +
  "C66NL6eA0m_O4MmDR55ozom_jIKIxXY3qSwW6rZjYYPq7bzNdLz1vzFrXmrk7DHFiwF2H7xVeJ2SOMgW9SlTcS-x" +
  "aZ_sfyEYimAlQwlIMPQ8B6f7fXNEvpUyHcVwVoLH4lGbyKzYoh8qkEq53mVKrDqIv0cp6RrPnI4NgeuOz4jCU2lt" +
  "-fmliXzl44w_4grXX9jhufX88NIAJpQP9NhmI_ohnADjdBjCQiUH_t-P0NXQsddMWTS1GH829x0ntvMgduA_Y14K" +
  "z0XemuCCkCyayNSBfICbpI4YA2VjIeZcgt3GZpALuiz0fXJzW-Vz5q2_wgZeNGEmh9HbzkA5576TE6W1X__QQ0Tw" +
  "mPvNppmauSx5sceZi52lvtW5_Ltw0z6H4KHVBOQwqnTmL_N1eCLhMZHaWTcvTwNP12_GaTpCU1cmXpbB2ekvLuFS" +
  "gXLrWx-D9K7DmPTtasFEw5E5Og0KMx3uckOUw7JkUMTe_9vNmFil3PRKC85sSYVc7zopDa24gYk0y1iN0yQpH8qb" +
  "pcewbmBrNVB2bOH5F3Sbw7rRRjeczbUem_GLHv1oyMRVmj1gxfTKf-Q8wIF3ltp-rxRE9m4gNuAAt4uLxC93WSTI" +
  "WEP6d8vaPz5V-e-XA5Trc61ldgFeU49tCOU8wIF9V9XiRNDq5H4F6smEkBPTns5xITtJ5WS0KiLhqKjlAhNiUVjl" +
  "xdEfyoapbSyWhWCEd2vs9rBEl4mdeFI78hHYy3gxxlEOjnpamrx9BdYHtj7xzzbk4NJz2fd65sokj6-P62Y_o3_W" +
  "xVcplFDHC2sn8sLZAam1cu4TazCMMkdahYSXc0xf8GP5M-oklCmfUdXjfDVQh4ztA9lcakWzFkLT5QpNaBlTzV0w" +
  "sM23ZxZPX2zENxwYhTFSEGbP6l0R0iWqsjsMzgAnTnfJW4P5R6y8czMkWD-2-ZKJTiQ5eB6qRfj4Ok_DiU59M2EG" +
  "LuuVhkvc9geJruG4B4vkHNXscEHi_sPFTowzwlgCqgKrf8U1NypOIlBGeb6AITrEerDx0RxJCF677f4H28nTA456" +
  "QfSq0dZ8d9rBC5VUfUef6fR4eA1dam2_SpaMQHRTNGF8j-k-egZm7JhXh05kwwNMbnk3cJ2Th4xRVA3nGHLw_GUI" +
  "NhP5N11eNr90O0gMBeBB-XiWaWd9dS7ueBkB4eTi8yzrA5NfcFsKXI4LByYI5ibfy75z7K1NnvJFaVETeIXt4tmc" +
  "vCdHujlVQFl_FFffL-KHSvLuG_mFllSdpp7GGSBpRo_wpKeOI2qVNhAN5aLpa5ZjLI-y2tgJsfX1nWgSW-Y8PEb8" +
  "Qu2dnBOyZRgZ19sMaxfg7l7LFC1jimKblG1F9g27zninku435VNwXuk3uvdl3GX2M55unx6FH87hTcc1GyVOReLK" +
  "zHx8g2B1LU1P9AsfT0MvRabyDliz70xOX3i8SvCLXwJFad7tyYKELS9HRq1mEzU56_RVwxToC2z6Idguke-v3Ay-" +
  "SHYKhSDmj_WrF2Gfno8LnYwR9VRbYrXggoSrEC8_Mzc5d0t6lfDlsbJ4w9BrfRcGcxunAuLoS9MYedwf89wk67m_" +
  "AnbUZ0V7dte38COwo9Z_EwPCrDX7TlQc5DhhzvQWifI10v3QwpaMx1W43zasPYZwjRWWRinZ0uqG653gZjvfskd_" +
  "4LNutTTpga7r1npzeELoiTy8uvXLVBNIAR49lxSPK7yC37-15JcH5N2I_0xeDewgwJD0jy7jmIuGXBFpld0Qlwep" +
  "8oqK2A-H4t6yuyRMQ99Er8tb4ASGYr8olC4H6sms_PY0KKVM5zZK-jwQwr1W1XY-1mhHA9htGbaEhwMEtqunvUqD" +
  "_JEoWHPf78sD1w-XCaTxgKKhX4B3YLgp9a4jW0PBm5qwGaOpeHXwMfI2CZt0ALf2fnROkB3qTIfTG5C_J9YJLwe3" +
  "YYKNjTp5S3aaSsZ6POPddxKmuDLp1SvcD1msPNtrAMrGHOOWFvI"

/** The 3,309-byte signature. */
export const sampleSignature = (): string =>
  "OoZp4UFkcPYtK0zVrb2klXKGLM8ALiN3xlRaLezeQzxaELCD0s0Lg7o1dLVB2-xWlHm_RcBML2AZIIiLp7nBp11h" +
  "cELyc7bBreeFmbd-v-tn4j5EvLCg-KsoxyvVHbEeYz5fBsYhXv2lZOqhAafd95oAgkdjwZEHVR2tundAkZYDzKLW" +
  "MqxMA6HWM9hJryal9GuaA1mMwzlfrupRd11KbQaVGUGDh3-PG07trAavY8Yba4eR1H-MLbHk49c76gwDzAy97q7X" +
  "3-Jq9L4bGFr7p0BLInedNiMYS0ME3ICUWNOhkZNlsl2IW7JZgPA9HxQB13UYXe1OaU4jfUmlzoCyHapnwt29ZnJv" +
  "FlFey_2_IgoKA4nRa9HYqMVQoMpKaVNuq2ano1CTjcx8XyseZy9sPgolGOQEF7zLybWRtHjCJpax9VVaJKLbOeWt" +
  "Akzyd5KDpI_mcFg-gzPBrAej4mLaVFkQ1Ov4JGjxVaxFdoTNaSWk7KFIVL8QSV6DxZlsyco35xZPitLocr2hR0dY" +
  "zToaEEIpdlC_9a0ywGAYuUgCPzB2zs2Co39u1DxuOGu3pV5RtFMOj9ZkbQZyhQve9Q1EbOk2TIHQp7yFTXfOwIo6" +
  "tt3_VdAsX0K7irvE1migl6b7ZDLuBKl0Y--pxq3xRFV5rXug2yvTGAEkSslX-mxEaDPUW5WpKjS-RxTy2NdFDpwC" +
  "x7FmlfKMsmxmYomVGeBtNW4X0xys_MhLcUBaGP1aND_XMeTahlkvo0MyZo0W44bQpQ1iJrtz7aHN_Ou23RS7E2Um" +
  "TUl39a2mFJist1CVKRXQENsTCWwAXt8ujsWXBAu7XJbrYkY2f3L-Ddoy62INFbqi89QG_XWL7Gio0qS_fEcb4tkC" +
  "EWL6APyX2-H5IvzFtQJif83G1aIa5ZDcI8fs3ULdQh6lkDd3Ng9cBus6OHpc3Bp0qkjOH4WMlQJYfwPWSgLPXB9v" +
  "R3-x20ZA-5yyGbfaBHbUSA3hK3JXZf5LaH25E36UPL6jBaf6nG2WY8HGMgEGM2ZclOvDJ6HhIBnqW_1vWDS9EMyO" +
  "_f867lTV9poyQ1YwQurdOhP2sHsrS6K5FFC2lsyE04XH6Szk2HmweFDXeZrpd6FSpDHYvVcPreUPJaR1dcY8xMsr" +
  "FWAg5xyj-xOHdLB1h0jibN-o5uu9SkdlXcytlbWtKXhyDvdeJ4SKbdU-QF6WEOqHIAAbV1vz-WukITyJtTfitxJj" +
  "G2msf4gE6e5JOCuwyUhFomAljsFh2rEk6mshAkcMhZjtazaCpxGbi8JiQz1CHhjlRYDDPc2FbScALuP5ZCwuv2K2" +
  "uJZUy6Klh1ATZPjAcrs-ABISeLo5x862bTgi41tdXIQSd_Sob3MxpoZCojf7o-TGb9uk8QuXuDZeWBPN_Rx87xz0" +
  "I5AWFntAuIATpIHCzOrjk4r2RGTqpA_xug-zGiskM1SxlSJfeoVdQDZhbjVXK6uZAYO4OJ4SqbKjVwQPqneGWfej" +
  "Jm4pmMmffNNaDRoigNdOEewa7ua8BL-7BZWClKpd9Zl7Y72UKiwvl_IOg4vKaaWoemxnZ4o_sisW8v1rWzWTnh8S" +
  "Vs4MG2LMEg5ZwDWEva0hiA6Om5nUFSFfEaJb1OAMJpefFkQxZ_vyYxTeHeIcadmc8PhxpILVxogb6bs9_Twi9993" +
  "-KOSwv6VVmHVw0g5LO_17cRCHbegHuso9UjPXaRjf6885h4QMQEUz5jBZvjoDZD48ZxZPS0QNXLjet4qwIZiXg_9" +
  "0sxSB1oo_ErWyb-sCIOGK5h_ledhRew_eG3Ua8Lhs_FzJjhLc4PoaYDGTo1XEwseWn_W9ZEGCJR18ltvLnLCJDrq" +
  "9r9C8VVK8ZLS0Bs6nBvMdbSznTGLo5_Km7FApFuXYujV7CpSK-q9-Q5HfG815sS8YREKagu2I1jLcXez2YQpdsjH" +
  "h2GTDel-M2K1Bf0Jox39KqO-oM5cx64w0cUYuSYBmMl3gpeGr-Zz6PCeWYl1CUQXSYKRjes6Y1mvWo30RKvxptfg" +
  "NA-cJgnnFWlvSIroTJWp54w3DAFbH7Anz749SyUNRhQZbR054rGDOvW7ieJECy7qQNNCMTij3ejhryrpIErMJUjA" +
  "ummxoj1-EAId9Kt640wMPKHQInJyf3yOcaT0x-NA0rHiHlC0Et32gNSSAZFor1da9xkRnmZEeR-kV6rwABwavXn4" +
  "HF1TmahLd_V8T5EB31zn9U3EGcACnOJuiCu24Ar2qs9AK7T1JCv60WdL5E9Qnxy15bMRFgNZUjNDqeESwg7CP1rG" +
  "tHVDEnjEun2_0-uU30iNsf5ng6f3qxmSH9DNuwWamFLfFqMyCymstCehHKieypaXHpYbpjizGAYbNsGDHStXnrpD" +
  "3u_zUTnAyVhiTp-KRMoB8QzhW1PDMJO0XTBBrYdNQEnFxHNGbjNUuWodwAIatq7TJvI2N12tNx7onmHw9FlHE974" +
  "aZhUjCV1XbEDvI63Ee-5LuXl_kBwhbput-zKG8OkfljlrvheLrpP5sGE-27TfsxPd01OWPoT4mZRCcxvVNR-J_sE" +
  "_Dfp-5z0llt47jyg03eiUFqbO-rZVzOl1GFKsfiXLVLoks9lOqo_P6rk4Npxc0emQrubHvtx7MjH5yRn0ZjI5jLf" +
  "6ppEax_M8bkernZhrK22VdAWNQe2lYjb3Xp-0BXaaWVWb6f8pXI65pX8rpmiY43zZtFRPt0vHJAV7HW8i-hxqFaf" +
  "RhQXW04mke5mAsxfoS_MK9WkAlYFrHzmQLmQ50BGkOQ_wcGPl073MvCDeVt1kUExPzyFfWEsgiORQwU_nrWRDGNm" +
  "dVsoLoOF3MYckYUeFvPFs4mRM9veEGj1J8rCMnHKICz4OzjcznrXb5fvoq1z-ukGVW45zxGHpXhQfBhEmB9p283a" +
  "DXh2uM76qLMXLqlDKSnRWkJw31a4CUTIv2dMXBkY-knc-qe0q5-6l0lm6eiMdcJsPFZa_v5zywScryWswH5cz4C-" +
  "6oikQW8efUj92ah2ZK3G7nUM57OWpAaZRMZt4Xf8LSQ1nIzj8eZdJxbreVJ2Mi4fULve4DUe-ARxXGyGjxcRpEOR" +
  "z2jJ-2PVxbjbJbz_Bvs5i9yg9_teoMeVQ39_JzDF5RUqoJkiVUSaa8nRdM-yx_aUQzfV5TSIQOidNm-dhQMgGUct" +
  "p5ROv9N2mbOrfl0KHpHwkHWhdWn5zgushF-4Xsw-L8JnkuL9K-utmZSTLXTGS6ZCThcsXLm2JhGM2fwwTjEDV-Zw" +
  "p3168XZHYHWi1SxTK_avl1sU3K2XmsrJOTG6FNruVxU_l__B9AFCXlClkgipfts7lAriiNburt7VNXnGbFXDgD9e" +
  "QwBfzd6kyNmB0eTfeenLEEYFyCTq7uRRPeFM_aAzFT5YIWF0mFEDZZN083ccYYOjbEdhBicTjkjO-KvRc3m5YZGg" +
  "r5RpJmxYHW6kul7tRu8g8jummTKeZjKp5UD6ryhXyL4bwllijlhKfPMJY1yGLsxdiu6A6yYlkIkqUvY7wisYvUND" +
  "rgj_C7giWSehcKZ1fyRMm80HQ_PD8WMb74u7VoY7kwLCsfM8dmHUfGMHAWKo1DIgY6a28p4ztGRsTP4A7p13HrfO" +
  "LfbXflKIUCT8ZM1PO8MSa_nt_MuWTL4C1pNucrc6DoHUggKCUWjerGsbToOnrHKzaUh8f0f8QMLaxNbm4LeZ4aBL" +
  "QoZHnK14SR7rCbTaafBTtiy87i2XUhz4BVUjf9aMRhPOhSzOp1Ti30Ka9NOZMCG4mDNA8Xgxm6meRWkwo0uV9MA7" +
  "FISIwB8aQQri1ztTqbSBYiSD92pAqDXbEKyWkKzEr_4AwVA-HvWdk6pHpNAWv4CuZV1c0x0l0eG-5wz9NZBDyHb7" +
  "IphvsYcv31o0-qlsB9ALgbiHvhbq2DPyfu-R9Hqg8WSVIomwCtYI8TZ_2HRtu5E36lNO5F7NtzlpeMFEB7m7vcK2" +
  "ZG5n58PuGwesEAEc_3UFVPKJo5KvXEmZgY_jnrpDtvHhfYxgVqiwNBTN4hQLYXlWoQHT3TIK1j3BLPOe9iLQ2sVR" +
  "DEVite1H1YurrymcrnFzX8NJFqKX0O6T2PVeDv7N2PHik0s9L8_LLbCgmVf1fAdov2ySJeBpYBXPgBKYr9NeLclu" +
  "0LRJaTY38xqas8kBZkYqI_spn86TlYCzQQ8LTbWq5z6e9lYfM2wAlrOIw_gSy_CFr5-2TyPweDO4kBQXTbFE9FOD" +
  "L2rxPcGApBZchtqhl71z035d4AEREfodvfzIGr0hIhkR6nZEUsy5aPR02hMrihPiInyGgxGE7ADrrmRigayTWyQS" +
  "6A6i3Fk0wom6aO4vuxoEKi16m7oZHR9MUWF33Q1JqcruAAgOEBF9lbC58C5DSGfA5k5ibIOYAAAAAAAAAAAAAAAA" +
  "AAAABg4THSMo"
