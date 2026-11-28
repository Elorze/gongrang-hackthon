import{Matrix3,Vector2,Color,mergeUniforms as DJ,Vector3,Mesh,BoxGeometry,ShaderMaterial,BackSide,cloneUniforms as jJ,Matrix4,ColorManagement,SRGBTransfer,PlaneGeometry,FrontSide,getUnlitUniformColorSpace as iJ,IntType,warn,HalfFloatType,UnsignedByteType,FloatType,RGBAFormat,Plane,WebGLRenderTarget,CubeTexture,NoBlending,LinearMipmapLinearFilter,LinearFilter,CubeCamera,floorPowerOfTwo as pQ,CubeReflectionMapping,CubeRefractionMapping,LinearSRGBColorSpace,EquirectangularReflectionMapping,EquirectangularRefractionMapping,warnOnce,Uint32BufferAttribute,Uint16BufferAttribute,error,DataArrayTexture,Vector4,BufferGeometry,Float32BufferAttribute,RawShaderMaterial,OrthographicCamera,DepthTexture,DepthStencilFormat,UnsignedInt248Type,NoToneMapping,CustomToneMapping,NeutralToneMapping,AgXToneMapping,ACESFilmicToneMapping,CineonToneMapping,ReinhardToneMapping,LinearToneMapping,Data3DTexture,AlwaysCompare,Texture,CubeDepthTexture,GLSL3,VSMShadowMap,PCFShadowMap,AddOperation,MixOperation,MultiplyOperation,LinearTransfer,UniformsUtils,DoubleSide,NormalBlending,TangentSpaceNormalMap,ObjectSpaceNormalMap,Layers,RGFormat,RG11_EAC_Format,RED_GREEN_RGTC2_Format,MeshDepthMaterial,MeshDistanceMaterial,BufferAttribute,PCFSoftShadowMap,DepthFormat,NearestFilter,UnsignedIntType,GreaterEqualCompare,LessEqualCompare,Frustum,LessEqualDepth,ReverseSubtractEquation,SubtractEquation,AddEquation,OneMinusConstantAlphaFactor,ConstantAlphaFactor,OneMinusConstantColorFactor,ConstantColorFactor,OneMinusDstAlphaFactor,OneMinusDstColorFactor,OneMinusSrcAlphaFactor,OneMinusSrcColorFactor,DstAlphaFactor,DstColorFactor,SrcAlphaSaturateFactor,SrcAlphaFactor,SrcColorFactor,OneFactor,ZeroFactor,NotEqualDepth,GreaterDepth,GreaterEqualDepth,EqualDepth,LessDepth,AlwaysDepth,NeverDepth,CullFaceNone,CullFaceBack,CullFaceFront,CustomBlending,MultiplyBlending,SubtractiveBlending,AdditiveBlending,ReversedDepthFuncs as gQ,MinEquation,MaxEquation,MirroredRepeatWrapping,ClampToEdgeWrapping,RepeatWrapping,LinearMipmapNearestFilter,NearestMipmapLinearFilter,NearestMipmapNearestFilter,NotEqualCompare,GreaterCompare,EqualCompare,LessCompare,NeverCompare,NoColorSpace,getByteLength as aJ,UnsignedShortType,createElementNS as lQ,UnsignedShort4444Type,UnsignedShort5551Type,UnsignedInt5999Type,UnsignedInt101111Type,ByteType,ShortType,AlphaFormat,RGBFormat,RedFormat,RedIntegerFormat,RGIntegerFormat,RGBAIntegerFormat,RGB_S3TC_DXT1_Format,RGBA_S3TC_DXT1_Format,RGBA_S3TC_DXT3_Format,RGBA_S3TC_DXT5_Format,RGB_PVRTC_4BPPV1_Format,RGB_PVRTC_2BPPV1_Format,RGBA_PVRTC_4BPPV1_Format,RGBA_PVRTC_2BPPV1_Format,RGB_ETC1_Format,RGB_ETC2_Format,RGBA_ETC2_EAC_Format,R11_EAC_Format,SIGNED_R11_EAC_Format,SIGNED_RG11_EAC_Format,RGBA_ASTC_4x4_Format,RGBA_ASTC_5x4_Format,RGBA_ASTC_5x5_Format,RGBA_ASTC_6x5_Format,RGBA_ASTC_6x6_Format,RGBA_ASTC_8x5_Format,RGBA_ASTC_8x6_Format,RGBA_ASTC_8x8_Format,RGBA_ASTC_10x5_Format,RGBA_ASTC_10x6_Format,RGBA_ASTC_10x8_Format,RGBA_ASTC_10x10_Format,RGBA_ASTC_12x10_Format,RGBA_ASTC_12x12_Format,RGBA_BPTC_Format,RGB_BPTC_SIGNED_Format,RGB_BPTC_UNSIGNED_Format,RED_RGTC1_Format,SIGNED_RED_RGTC1_Format,SIGNED_RED_GREEN_RGTC2_Format,ExternalTexture,EventDispatcher,PerspectiveCamera,ArrayCamera,WebXRController,RAD2DEG as mQ,DataTexture,createCanvasElement,SRGBColorSpace,REVISION,log,FrustumArray,WebGLCoordinateSystem,probeAsync as cQ}from"./three.core.js";export{AdditiveAnimationBlendMode,AlwaysStencilFunc,AmbientLight,AnimationAction,AnimationClip,AnimationLoader,AnimationMixer,AnimationObjectGroup,AnimationUtils,ArcCurve,ArrowHelper,AttachedBindMode,Audio,AudioAnalyser,AudioContext,AudioListener,AudioLoader,AxesHelper,BasicDepthPacking,BasicShadowMap,BatchedMesh,BezierInterpolant,Bone,BooleanKeyframeTrack,Box2,Box3,Box3Helper,BoxHelper,BufferGeometryLoader,Cache,Camera,CameraHelper,CanvasTexture,CapsuleGeometry,CatmullRomCurve3,CircleGeometry,Clock,ColorKeyframeTrack,Compatibility,CompressedArrayTexture,CompressedCubeTexture,CompressedTexture,CompressedTextureLoader,ConeGeometry,Controls,CubeTextureLoader,CubicBezierCurve,CubicBezierCurve3,CubicInterpolant,CullFaceFrontBack,Curve,CurvePath,CylinderGeometry,Cylindrical,DataTextureLoader,DataUtils,DecrementStencilOp,DecrementWrapStencilOp,DefaultLoadingManager,DetachedBindMode,DirectionalLight,DirectionalLightHelper,DiscreteInterpolant,DodecahedronGeometry,DynamicCopyUsage,DynamicDrawUsage,DynamicReadUsage,EdgesGeometry,EllipseCurve,EqualStencilFunc,Euler,ExtrudeGeometry,FileLoader,Float16BufferAttribute,Fog,FogExp2,FramebufferTexture,GLBufferAttribute,GLSL1,GreaterEqualStencilFunc,GreaterStencilFunc,GridHelper,Group,HTMLTexture,HemisphereLight,HemisphereLightHelper,IcosahedronGeometry,ImageBitmapLoader,ImageLoader,ImageUtils,IncrementStencilOp,IncrementWrapStencilOp,InstancedBufferAttribute,InstancedBufferGeometry,InstancedInterleavedBuffer,InstancedMesh,Int16BufferAttribute,Int32BufferAttribute,Int8BufferAttribute,InterleavedBuffer,InterleavedBufferAttribute,Interpolant,InterpolateBezier,InterpolateDiscrete,InterpolateLinear,InterpolateSmooth,InterpolationSamplingMode,InterpolationSamplingType,InvertStencilOp,KeepStencilOp,KeyframeTrack,LOD,LatheGeometry,LessEqualStencilFunc,LessStencilFunc,Light,LightProbe,LightShadow,Line,Line3,LineBasicMaterial,LineCurve,LineCurve3,LineDashedMaterial,LineLoop,LineSegments,LinearInterpolant,LinearMipMapLinearFilter,LinearMipMapNearestFilter,Loader,LoaderUtils,LoadingManager,LoopOnce,LoopPingPong,LoopRepeat,MOUSE,Material,MaterialBlending,MaterialLoader,MathUtils,Matrix2,MeshBasicMaterial,MeshLambertMaterial,MeshMatcapMaterial,MeshNormalMaterial,MeshPhongMaterial,MeshPhysicalMaterial,MeshStandardMaterial,MeshToonMaterial,NearestMipMapLinearFilter,NearestMipMapNearestFilter,NeverStencilFunc,NoNormalPacking,NormalAnimationBlendMode,NormalGAPacking,NormalRGPacking,NotEqualStencilFunc,NumberKeyframeTrack,Object3D,ObjectLoader,OctahedronGeometry,Path,PlaneHelper,PointLight,PointLightHelper,Points,PointsMaterial,PolarGridHelper,PolyhedronGeometry,PositionalAudio,PropertyBinding,PropertyMixer,QuadraticBezierCurve,QuadraticBezierCurve3,Quaternion,QuaternionKeyframeTrack,QuaternionLinearInterpolant,RGBADepthPacking,RGBDepthPacking,RGBIntegerFormat,RGDepthPacking,Ray,Raycaster,RectAreaLight,RenderObjectRefreshType,RenderTarget,RenderTarget3D,ReplaceStencilOp,RingGeometry,Scene,ShadowMaterial,Shape,ShapeGeometry,ShapePath,ShapeUtils,Skeleton,SkeletonHelper,SkinnedMesh,Source,Sphere,SphereGeometry,Spherical,SphericalHarmonics3,SplineCurve,SpotLight,SpotLightHelper,Sprite,SpriteMaterial,StaticCopyUsage,StaticDrawUsage,StaticReadUsage,StereoCamera,StreamCopyUsage,StreamDrawUsage,StreamReadUsage,StringKeyframeTrack,TOUCH,TetrahedronGeometry,TextureLoader,TextureSource,TextureUtils,Timer,TimestampQuery,TorusGeometry,TorusKnotGeometry,Triangle,TriangleFanDrawMode,TriangleStripDrawMode,TrianglesDrawMode,TubeGeometry,UVMapping,Uint8BufferAttribute,Uint8ClampedBufferAttribute,Uniform,UniformsGroup,VectorKeyframeTrack,VideoFrameTexture,VideoTexture,WebGL3DRenderTarget,WebGLArrayRenderTarget,WebGPUCoordinateSystem,WireframeGeometry,WrapAroundEnding,ZeroCurvatureEnding,ZeroSlopeEnding,ZeroStencilOp,getConsoleFunction,setConsoleFunction}from"./three.core.js";function tJ(){let z=null,Q=!1,J=null,$=null;function Z(G,U){$=z.requestAnimationFrame(Z);J(G,U)}return{start:function(){if(Q===!0)return;if(J===null)return;if(z===null)return;$=z.requestAnimationFrame(Z);Q=!0},stop:function(){if(z!==null)z.cancelAnimationFrame($);Q=!1},setAnimationLoop:function(G){J=G},setContext:function(G){z=G}}}function nQ(z){const Q=new WeakMap;function J(k,d){const{array:C,usage:g}=k,h=C.byteLength,E=z.createBuffer();z.bindBuffer(d,E);z.bufferData(d,C,g);k.onUploadCallback();let M;if(C instanceof Float32Array)M=z.FLOAT;else if(typeof Float16Array<"u"&&C instanceof Float16Array)M=z.HALF_FLOAT;else if(C instanceof Uint16Array)if(k.isFloat16BufferAttribute)M=z.HALF_FLOAT;else M=z.UNSIGNED_SHORT;else if(C instanceof Int16Array)M=z.SHORT;else if(C instanceof Uint32Array)M=z.UNSIGNED_INT;else if(C instanceof Int32Array)M=z.INT;else if(C instanceof Int8Array)M=z.BYTE;else if(C instanceof Uint8Array)M=z.UNSIGNED_BYTE;else if(C instanceof Uint8ClampedArray)M=z.UNSIGNED_BYTE;else throw Error("THREE.WebGLAttributes: Unsupported buffer data format: "+C);return{buffer:E,type:M,bytesPerElement:C.BYTES_PER_ELEMENT,version:k.version,size:h}}function $(k,d,C){const{array:g,updateRanges:h}=d;z.bindBuffer(C,k);if(h.length===0)z.bufferSubData(C,0,g);else{h.sort((M,S)=>M.start-S.start);let E=0;for(let M=1;M<h.length;M++){const S=h[E],_=h[M];if(_.start<=S.start+S.count+1)S.count=Math.max(S.count,_.start+_.count-S.start);else{++E;h[E]=_}}h.length=E+1;for(let M=0,S=h.length;M<S;M++){const _=h[M];z.bufferSubData(C,_.start*g.BYTES_PER_ELEMENT,g,_.start,_.count)}d.clearUpdateRanges()}d.onUploadCallback()}function Z(k){if(k.isInterleavedBufferAttribute)k=k.data;return Q.get(k)}function G(k){if(k.isInterleavedBufferAttribute)k=k.data;const d=Q.get(k);if(d){z.deleteBuffer(d.buffer);Q.delete(k)}}function U(k,d){if(k.isInterleavedBufferAttribute)k=k.data;if(k.isGLBufferAttribute){const g=Q.get(k);if(!g||g.version<k.version)Q.set(k,{buffer:k.buffer,type:k.type,bytesPerElement:k.elementSize,version:k.version});return}const C=Q.get(k);if(C===void 0)Q.set(k,J(k,d));else if(C.version<k.version){if(C.size!==k.array.byteLength)throw Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");$(C.buffer,k,d);C.version=k.version}}return{get:Z,remove:G,update:U}}var oQ=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,sQ=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,iQ=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,aQ=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,tQ=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,rQ=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,eQ=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,z0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,J0=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Q0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,$0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,W0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,K0=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,q0=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,B0=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,G0=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,D0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,N0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Z0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,U0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,V0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Y0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,k0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,I0=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,H0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,X0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,E0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,A0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,O0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,F0="gl_FragColor = linearToOutputTexel( gl_FragColor );",M0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,L0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,y0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,w0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,C0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,S0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,R0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,P0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,v0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,T0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,f0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,h0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,j0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,x0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,_0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,b0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,d0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,u0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,p0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,g0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,l0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,m0=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,c0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,n0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,o0=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,s0=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,i0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,a0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,t0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,r0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,e0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,z1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,J1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Q1=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,$1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,W1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,K1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,q1=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,B1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,G1=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,D1=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,N1=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Z1=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,U1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,V1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Y1=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,k1=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,I1=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,H1=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,X1=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,E1=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,A1=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,O1=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,F1=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,M1=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,L1=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,y1=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,w1=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,C1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,S1=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,R1=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,P1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,v1=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,T1=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,f1=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,h1=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,j1=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,x1=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,_1=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,b1=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,d1=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,u1=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,p1=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,g1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,l1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,m1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,c1=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const n1=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,o1=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,s1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,i1=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,a1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,t1=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,r1=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,e1=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,z2=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,J2=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Q2=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,$2=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,W2=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,K2=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,q2=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,B2=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,G2=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,D2=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,N2=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Z2=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,U2=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,V2=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Y2=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,k2=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,I2=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,H2=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,X2=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,E2=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,A2=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,O2=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,F2=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,M2=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,L2=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,y2=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ShaderChunk={alphahash_fragment:oQ,alphahash_pars_fragment:sQ,alphamap_fragment:iQ,alphamap_pars_fragment:aQ,alphatest_fragment:tQ,alphatest_pars_fragment:rQ,aomap_fragment:eQ,aomap_pars_fragment:z0,batching_pars_vertex:J0,batching_vertex:Q0,begin_vertex:$0,beginnormal_vertex:W0,bsdfs:K0,iridescence_fragment:q0,bumpmap_pars_fragment:B0,clipping_planes_fragment:G0,clipping_planes_pars_fragment:D0,clipping_planes_pars_vertex:N0,clipping_planes_vertex:Z0,color_fragment:U0,color_pars_fragment:V0,color_pars_vertex:Y0,color_vertex:k0,common:I0,defaultnormal_vertex:H0,displacementmap_pars_vertex:X0,displacementmap_vertex:E0,emissivemap_fragment:A0,emissivemap_pars_fragment:O0,colorspace_fragment:F0,colorspace_pars_fragment:M0,envmap_fragment:L0,envmap_common_pars_fragment:y0,envmap_pars_fragment:w0,envmap_pars_vertex:C0,envmap_physical_pars_fragment:b0,envmap_vertex:S0,fog_vertex:R0,fog_pars_vertex:P0,fog_fragment:v0,fog_pars_fragment:T0,gradientmap_pars_fragment:f0,lightmap_pars_fragment:h0,lights_lambert_fragment:j0,lights_lambert_pars_fragment:x0,lights_pars_begin:_0,lights_toon_fragment:d0,lights_toon_pars_fragment:u0,lights_phong_fragment:p0,lights_phong_pars_fragment:g0,lights_physical_fragment:l0,lights_physical_pars_fragment:m0,lights_fragment_begin:c0,lights_fragment_maps:n0,lights_fragment_end:o0,lightprobes_pars_fragment:s0,logdepthbuf_fragment:i0,logdepthbuf_pars_fragment:a0,logdepthbuf_pars_vertex:t0,logdepthbuf_vertex:r0,map_fragment:e0,map_pars_fragment:z1,map_particle_fragment:J1,map_particle_pars_fragment:Q1,metalnessmap_fragment:$1,metalnessmap_pars_fragment:W1,morphinstance_vertex:K1,morphcolor_vertex:q1,morphnormal_vertex:B1,morphtarget_pars_vertex:G1,morphtarget_vertex:D1,normal_fragment_begin:N1,normal_fragment_maps:Z1,normal_pars_fragment:U1,normal_pars_vertex:V1,normal_vertex:Y1,normalmap_pars_fragment:k1,clearcoat_normal_fragment_begin:I1,clearcoat_normal_fragment_maps:H1,clearcoat_pars_fragment:X1,iridescence_pars_fragment:E1,opaque_fragment:A1,packing:O1,premultiplied_alpha_fragment:F1,project_vertex:M1,dithering_fragment:L1,dithering_pars_fragment:y1,roughnessmap_fragment:w1,roughnessmap_pars_fragment:C1,shadowmap_pars_fragment:S1,shadowmap_pars_vertex:R1,shadowmap_vertex:P1,shadowmask_pars_fragment:v1,skinbase_vertex:T1,skinning_pars_vertex:f1,skinning_vertex:h1,skinnormal_vertex:j1,specularmap_fragment:x1,specularmap_pars_fragment:_1,tonemapping_fragment:b1,tonemapping_pars_fragment:d1,transmission_fragment:u1,transmission_pars_fragment:p1,uv_pars_fragment:g1,uv_pars_vertex:l1,uv_vertex:m1,worldpos_vertex:c1,background_vert:n1,background_frag:o1,backgroundCube_vert:s1,backgroundCube_frag:i1,cube_vert:a1,cube_frag:t1,depth_vert:r1,depth_frag:e1,distance_vert:z2,distance_frag:J2,equirect_vert:Q2,equirect_frag:$2,linedashed_vert:W2,linedashed_frag:K2,meshbasic_vert:q2,meshbasic_frag:B2,meshlambert_vert:G2,meshlambert_frag:D2,meshmatcap_vert:N2,meshmatcap_frag:Z2,meshnormal_vert:U2,meshnormal_frag:V2,meshphong_vert:Y2,meshphong_frag:k2,meshphysical_vert:I2,meshphysical_frag:H2,meshtoon_vert:X2,meshtoon_frag:E2,points_vert:A2,points_frag:O2,shadow_vert:F2,shadow_frag:M2,sprite_vert:L2,sprite_frag:y2},UniformsLib={common:{diffuse:{value:new Color(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Matrix3},alphaMap:{value:null},alphaMapTransform:{value:new Matrix3},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Matrix3}},envmap:{envMap:{value:null},envMapRotation:{value:new Matrix3},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:0.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Matrix3}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Matrix3}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Matrix3},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Matrix3},normalScale:{value:new Vector2(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Matrix3},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Matrix3}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Matrix3}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Matrix3}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:0.00025},fogNear:{value:1},fogFar:{value:2000},fogColor:{value:new Color(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Color(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Matrix3},alphaTest:{value:0},uvTransform:{value:new Matrix3}},sprite:{diffuse:{value:new Color(16777215)},opacity:{value:1},center:{value:new Vector2(0.5,0.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Matrix3},alphaMap:{value:null},alphaMapTransform:{value:new Matrix3},alphaTest:{value:0}}},ShaderLib={basic:{uniforms:DJ([UniformsLib.common,UniformsLib.specularmap,UniformsLib.envmap,UniformsLib.aomap,UniformsLib.lightmap,UniformsLib.fog]),vertexShader:ShaderChunk.meshbasic_vert,fragmentShader:ShaderChunk.meshbasic_frag},lambert:{uniforms:DJ([UniformsLib.common,UniformsLib.specularmap,UniformsLib.envmap,UniformsLib.aomap,UniformsLib.lightmap,UniformsLib.emissivemap,UniformsLib.bumpmap,UniformsLib.normalmap,UniformsLib.displacementmap,UniformsLib.fog,UniformsLib.lights,{emissive:{value:new Color(0)},envMapIntensity:{value:1}}]),vertexShader:ShaderChunk.meshlambert_vert,fragmentShader:ShaderChunk.meshlambert_frag},phong:{uniforms:DJ([UniformsLib.common,UniformsLib.specularmap,UniformsLib.envmap,UniformsLib.aomap,UniformsLib.lightmap,UniformsLib.emissivemap,UniformsLib.bumpmap,UniformsLib.normalmap,UniformsLib.displacementmap,UniformsLib.fog,UniformsLib.lights,{emissive:{value:new Color(0)},specular:{value:new Color(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ShaderChunk.meshphong_vert,fragmentShader:ShaderChunk.meshphong_frag},standard:{uniforms:DJ([UniformsLib.common,UniformsLib.envmap,UniformsLib.aomap,UniformsLib.lightmap,UniformsLib.emissivemap,UniformsLib.bumpmap,UniformsLib.normalmap,UniformsLib.displacementmap,UniformsLib.roughnessmap,UniformsLib.metalnessmap,UniformsLib.fog,UniformsLib.lights,{emissive:{value:new Color(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ShaderChunk.meshphysical_vert,fragmentShader:ShaderChunk.meshphysical_frag},toon:{uniforms:DJ([UniformsLib.common,UniformsLib.aomap,UniformsLib.lightmap,UniformsLib.emissivemap,UniformsLib.bumpmap,UniformsLib.normalmap,UniformsLib.displacementmap,UniformsLib.gradientmap,UniformsLib.fog,UniformsLib.lights,{emissive:{value:new Color(0)}}]),vertexShader:ShaderChunk.meshtoon_vert,fragmentShader:ShaderChunk.meshtoon_frag},matcap:{uniforms:DJ([UniformsLib.common,UniformsLib.bumpmap,UniformsLib.normalmap,UniformsLib.displacementmap,UniformsLib.fog,{matcap:{value:null}}]),vertexShader:ShaderChunk.meshmatcap_vert,fragmentShader:ShaderChunk.meshmatcap_frag},points:{uniforms:DJ([UniformsLib.points,UniformsLib.fog]),vertexShader:ShaderChunk.points_vert,fragmentShader:ShaderChunk.points_frag},dashed:{uniforms:DJ([UniformsLib.common,UniformsLib.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ShaderChunk.linedashed_vert,fragmentShader:ShaderChunk.linedashed_frag},depth:{uniforms:DJ([UniformsLib.common,UniformsLib.displacementmap]),vertexShader:ShaderChunk.depth_vert,fragmentShader:ShaderChunk.depth_frag},normal:{uniforms:DJ([UniformsLib.common,UniformsLib.bumpmap,UniformsLib.normalmap,UniformsLib.displacementmap,{opacity:{value:1}}]),vertexShader:ShaderChunk.meshnormal_vert,fragmentShader:ShaderChunk.meshnormal_frag},sprite:{uniforms:DJ([UniformsLib.sprite,UniformsLib.fog]),vertexShader:ShaderChunk.sprite_vert,fragmentShader:ShaderChunk.sprite_frag},background:{uniforms:{uvTransform:{value:new Matrix3},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ShaderChunk.background_vert,fragmentShader:ShaderChunk.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Matrix3}},vertexShader:ShaderChunk.backgroundCube_vert,fragmentShader:ShaderChunk.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ShaderChunk.cube_vert,fragmentShader:ShaderChunk.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ShaderChunk.equirect_vert,fragmentShader:ShaderChunk.equirect_frag},distance:{uniforms:DJ([UniformsLib.common,UniformsLib.displacementmap,{referencePosition:{value:new Vector3},nearDistance:{value:1},farDistance:{value:1000}}]),vertexShader:ShaderChunk.distance_vert,fragmentShader:ShaderChunk.distance_frag},shadow:{uniforms:DJ([UniformsLib.lights,UniformsLib.fog,{color:{value:new Color(0)},opacity:{value:1}}]),vertexShader:ShaderChunk.shadow_vert,fragmentShader:ShaderChunk.shadow_frag}};ShaderLib.physical={uniforms:DJ([ShaderLib.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Matrix3},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Matrix3},clearcoatNormalScale:{value:new Vector2(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Matrix3},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Matrix3},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Matrix3},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Matrix3},sheen:{value:0},sheenColor:{value:new Color(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Matrix3},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Matrix3},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Matrix3},transmissionSamplerSize:{value:new Vector2},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Matrix3},attenuationDistance:{value:0},attenuationColor:{value:new Color(0)},specularColor:{value:new Color(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Matrix3},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Matrix3},anisotropyVector:{value:new Vector2},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Matrix3}}]),vertexShader:ShaderChunk.meshphysical_vert,fragmentShader:ShaderChunk.meshphysical_frag};const RJ={r:0,b:0,g:0},w2=new Matrix4,rJ=new Matrix3;rJ.set(-1,0,0,0,1,0,0,0,1);function C2(z,Q,J,$,Z,G){const U=new Color(0);let k=Z===!0?0:1,d,C,g=null,h=0,E=null;function M(X){let P=X.isScene===!0?X.background:null;if(P&&P.isTexture){const I=X.backgroundBlurriness>0;P=Q.get(P,I)}return P}function S(X){let P=!1;const I=M(X);if(I===null)D(U,k);else if(I&&I.isColor){D(I,1);P=!0}const O=z.xr.getEnvironmentBlendMode();if(O==="additive")J.buffers.color.setClear(0,0,0,1,G);else if(O==="alpha-blend")J.buffers.color.setClear(0,0,0,0,G);if(z.autoClear||P){J.buffers.depth.setTest(!0);J.buffers.depth.setMask(!0);J.buffers.color.setMask(!0);z.clear(z.autoClearColor,z.autoClearDepth,z.autoClearStencil)}}function _(X,P){const I=M(P);if(I&&I.isCubeTexture){if(C===void 0){C=new Mesh(new BoxGeometry(1,1,1),new ShaderMaterial({name:"BackgroundCubeMaterial",uniforms:jJ(ShaderLib.backgroundCube.uniforms),vertexShader:ShaderLib.backgroundCube.vertexShader,fragmentShader:ShaderLib.backgroundCube.fragmentShader,side:BackSide,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1}));C.geometry.deleteAttribute("normal");C.geometry.deleteAttribute("uv");C.onBeforeRender=function(O,v,q){this.matrixWorld.copyPosition(q.matrixWorld)};Object.defineProperty(C.material,"envMap",{get:function(){return this.uniforms.envMap.value}});$.update(C)}C.material.uniforms.envMap.value=I;C.material.uniforms.backgroundBlurriness.value=P.backgroundBlurriness;C.material.uniforms.backgroundIntensity.value=P.backgroundIntensity;C.material.uniforms.backgroundRotation.value.setFromMatrix4(w2.makeRotationFromEuler(P.backgroundRotation)).transpose();if(I.isRenderTargetTexture===!1)C.material.uniforms.backgroundRotation.value.premultiply(rJ);C.material.toneMapped=ColorManagement.getTransfer(I.colorSpace)!==SRGBTransfer;if(g!==I||h!==I.version||E!==z.toneMapping){C.material.needsUpdate=!0;g=I;h=I.version;E=z.toneMapping}C.layers.enableAll();X.unshift(C,C.geometry,C.material,0,0,null)}else if(I&&I.isTexture){if(d===void 0){d=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({name:"BackgroundMaterial",uniforms:jJ(ShaderLib.background.uniforms),vertexShader:ShaderLib.background.vertexShader,fragmentShader:ShaderLib.background.fragmentShader,side:FrontSide,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1}));d.geometry.deleteAttribute("normal");Object.defineProperty(d.material,"map",{get:function(){return this.uniforms.t2D.value}});$.update(d)}d.material.uniforms.t2D.value=I;d.material.uniforms.backgroundIntensity.value=P.backgroundIntensity;d.material.toneMapped=ColorManagement.getTransfer(I.colorSpace)!==SRGBTransfer;if(I.matrixAutoUpdate===!0)I.updateMatrix();d.material.uniforms.uvTransform.value.copy(I.matrix);if(g!==I||h!==I.version||E!==z.toneMapping){d.material.needsUpdate=!0;g=I;h=I.version;E=z.toneMapping}d.layers.enableAll();X.unshift(d,d.geometry,d.material,0,0,null)}}function D(X,P){X.getRGB(RJ,iJ(z));J.buffers.color.setClear(RJ.r,RJ.g,RJ.b,P,G)}function B(){if(C!==void 0){C.geometry.dispose();C.material.dispose();C=void 0}if(d!==void 0){d.geometry.dispose();d.material.dispose();d=void 0}}return{getClearColor:function(){return U},setClearColor:function(X,P=1){U.set(X);k=P;D(U,k)},getClearAlpha:function(){return k},setClearAlpha:function(X){k=X;D(U,k)},render:S,addToRenderList:_,dispose:B}}function S2(z,Q){const J=z.getParameter(z.MAX_VERTEX_ATTRIBS),$={},Z=E(null);let G=Z,U=!1;function k(R,l,Bz,F,s){let a=!1;const j=h(R,F,Bz,l);if(G!==j){G=j;C(G.object)}a=M(R,F,Bz,s);if(a)S(R,F,Bz,s);if(s!==null)Q.update(s,z.ELEMENT_ARRAY_BUFFER);if(a||U){U=!1;I(R,l,Bz,F);if(s!==null)z.bindBuffer(z.ELEMENT_ARRAY_BUFFER,Q.get(s).buffer)}}function d(){return z.createVertexArray()}function C(R){return z.bindVertexArray(R)}function g(R){return z.deleteVertexArray(R)}function h(R,l,Bz,F){const s=F.wireframe===!0;let a=$[l.id];if(a===void 0){a={};$[l.id]=a}const j=R.isInstancedMesh===!0?R.id:0;let Iz=a[j];if(Iz===void 0){Iz={};a[j]=Iz}let n=Iz[Bz.id];if(n===void 0){n={};Iz[Bz.id]=n}let t=n[s];if(t===void 0){t=E(d());n[s]=t}return t}function E(R){const l=[],Bz=[],F=[];for(let s=0;s<J;s++){l[s]=0;Bz[s]=0;F[s]=0}return{geometry:null,program:null,wireframe:!1,newAttributes:l,enabledAttributes:Bz,attributeDivisors:F,object:R,attributes:{},index:null}}function M(R,l,Bz,F){const s=G.attributes,a=l.attributes;let j=0;const Iz=Bz.getAttributes();for(const n in Iz)if(Iz[n].location>=0){const Gz=s[n];let Mz=a[n];if(Mz===void 0){if(n==="instanceMatrix"&&R.instanceMatrix)Mz=R.instanceMatrix;if(n==="instanceColor"&&R.instanceColor)Mz=R.instanceColor}if(Gz===void 0)return!0;if(Gz.attribute!==Mz)return!0;if(Mz&&Gz.data!==Mz.data)return!0;j++}if(G.attributesNum!==j)return!0;if(G.index!==F)return!0;return!1}function S(R,l,Bz,F){const s={},a=l.attributes;let j=0;const Iz=Bz.getAttributes();for(const n in Iz)if(Iz[n].location>=0){let Gz=a[n];if(Gz===void 0){if(n==="instanceMatrix"&&R.instanceMatrix)Gz=R.instanceMatrix;if(n==="instanceColor"&&R.instanceColor)Gz=R.instanceColor}const Mz={};Mz.attribute=Gz;if(Gz&&Gz.data)Mz.data=Gz.data;s[n]=Mz;j++}G.attributes=s;G.attributesNum=j;G.index=F}function _(){const R=G.newAttributes;for(let l=0,Bz=R.length;l<Bz;l++)R[l]=0}function D(R){B(R,0)}function B(R,l){const{newAttributes:Bz,enabledAttributes:F,attributeDivisors:s}=G;Bz[R]=1;if(F[R]===0){z.enableVertexAttribArray(R);F[R]=1}if(s[R]!==l){z.vertexAttribDivisor(R,l);s[R]=l}}function X(){const{newAttributes:R,enabledAttributes:l}=G;for(let Bz=0,F=l.length;Bz<F;Bz++)if(l[Bz]!==R[Bz]){z.disableVertexAttribArray(Bz);l[Bz]=0}}function P(R,l,Bz,F,s,a,j){if(j===!0)z.vertexAttribIPointer(R,l,Bz,s,a);else z.vertexAttribPointer(R,l,Bz,F,s,a)}function I(R,l,Bz,F){_();const s=F.attributes,a=Bz.getAttributes(),j=l.defaultAttributeValues;for(const Iz in a){const n=a[Iz];if(n.location>=0){let t=s[Iz];if(t===void 0){if(Iz==="instanceMatrix"&&R.instanceMatrix)t=R.instanceMatrix;if(Iz==="instanceColor"&&R.instanceColor)t=R.instanceColor}if(t!==void 0){const{normalized:Gz,itemSize:Mz}=t,c=Q.get(t);if(c===void 0)continue;const{buffer:Jz,type:Xz,bytesPerElement:yz}=c,wz=Xz===z.INT||Xz===z.UNSIGNED_INT||t.gpuType===IntType;if(t.isInterleavedBufferAttribute){const Az=t.data,lz=Az.isInterleavedBuffer===!0?Az.stride:Az.itemSize,fz=t.offset;if(Az.isInstancedInterleavedBuffer||Az.isInstancedBufferAttribute){for(let Pz=0;Pz<n.locationSize;Pz++)B(n.location+Pz,Az.meshPerAttribute);if(R.isInstancedMesh!==!0&&F._maxInstanceCount===void 0)F._maxInstanceCount=Az.meshPerAttribute*Az.count}else for(let Pz=0;Pz<n.locationSize;Pz++)D(n.location+Pz);z.bindBuffer(z.ARRAY_BUFFER,Jz);for(let Pz=0;Pz<n.locationSize;Pz++)P(n.location+Pz,Mz/n.locationSize,Xz,Gz,lz*yz,(fz+Mz/n.locationSize*Pz)*yz,wz)}else{if(t.isInstancedBufferAttribute){for(let Az=0;Az<n.locationSize;Az++)B(n.location+Az,t.meshPerAttribute);if(R.isInstancedMesh!==!0&&F._maxInstanceCount===void 0)F._maxInstanceCount=t.meshPerAttribute*t.count}else for(let Az=0;Az<n.locationSize;Az++)D(n.location+Az);z.bindBuffer(z.ARRAY_BUFFER,Jz);for(let Az=0;Az<n.locationSize;Az++)P(n.location+Az,Mz/n.locationSize,Xz,Gz,Mz*yz,Mz/n.locationSize*Az*yz,wz)}}else if(j!==void 0){const Gz=j[Iz];if(Gz!==void 0)switch(Gz.length){case 2:z.vertexAttrib2fv(n.location,Gz);break;case 3:z.vertexAttrib3fv(n.location,Gz);break;case 4:z.vertexAttrib4fv(n.location,Gz);break;default:z.vertexAttrib1fv(n.location,Gz)}}}}X()}function O(){T();for(const R in $){const l=$[R];for(const Bz in l){const F=l[Bz];for(const s in F){const a=F[s];for(const j in a){g(a[j].object);delete a[j]}delete F[s]}}delete $[R]}}function v(R){if($[R.id]===void 0)return;const l=$[R.id];for(const Bz in l){const F=l[Bz];for(const s in F){const a=F[s];for(const j in a){g(a[j].object);delete a[j]}delete F[s]}}delete $[R.id]}function q(R){for(const l in $){const Bz=$[l];for(const F in Bz){const s=Bz[F];if(s[R.id]===void 0)continue;const a=s[R.id];for(const j in a){g(a[j].object);delete a[j]}delete s[R.id]}}}function V(R){for(const l in $){const Bz=$[l],F=R.isInstancedMesh===!0?R.id:0,s=Bz[F];if(s===void 0)continue;for(const a in s){const j=s[a];for(const Iz in j){g(j[Iz].object);delete j[Iz]}delete s[a]}delete Bz[F];if(Object.keys(Bz).length===0)delete $[l]}}function T(){o();U=!0;if(G===Z)return;G=Z;C(G.object)}function o(){Z.geometry=null;Z.program=null;Z.wireframe=!1}return{setup:k,reset:T,resetDefaultState:o,dispose:O,releaseStatesOfGeometry:v,releaseStatesOfObject:V,releaseStatesOfProgram:q,initAttributes:_,enableAttribute:D,disableUnusedAttributes:X}}function R2(z,Q,J){let $;function Z(d){$=d}function G(d,C){z.drawArrays($,d,C);J.update(C,$,1)}function U(d,C,g){if(g===0)return;z.drawArraysInstanced($,d,C,g);J.update(C,$,g)}function k(d,C,g){if(g===0)return;Q.get("WEBGL_multi_draw").multiDrawArraysWEBGL($,d,0,C,0,g);let E=0;for(let M=0;M<g;M++)E+=C[M];J.update(E,$,1)}this.setMode=Z;this.render=G;this.renderInstances=U;this.renderMultiDraw=k}function P2(z,Q,J,$){let Z;function G(){if(Z!==void 0)return Z;if(Q.has("EXT_texture_filter_anisotropic")===!0){const q=Q.get("EXT_texture_filter_anisotropic");Z=z.getParameter(q.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else Z=0;return Z}function U(q){if(q!==RGBAFormat&&$.convert(q)!==z.getParameter(z.IMPLEMENTATION_COLOR_READ_FORMAT))return!1;return!0}function k(q){const V=q===HalfFloatType&&(Q.has("EXT_color_buffer_half_float")||Q.has("EXT_color_buffer_float"));if(q!==UnsignedByteType&&q!==FloatType&&!V&&$.convert(q)!==z.getParameter(z.IMPLEMENTATION_COLOR_READ_TYPE))return!1;return!0}function d(q){if(q==="highp"){if(z.getShaderPrecisionFormat(z.VERTEX_SHADER,z.HIGH_FLOAT).precision>0&&z.getShaderPrecisionFormat(z.FRAGMENT_SHADER,z.HIGH_FLOAT).precision>0)return"highp";q="mediump"}if(q==="mediump"){if(z.getShaderPrecisionFormat(z.VERTEX_SHADER,z.MEDIUM_FLOAT).precision>0&&z.getShaderPrecisionFormat(z.FRAGMENT_SHADER,z.MEDIUM_FLOAT).precision>0)return"mediump"}return"lowp"}let C=J.precision!==void 0?J.precision:"highp";const g=d(C);if(g!==C){warn("WebGLRenderer:",C,"not supported, using",g,"instead.");C=g}const h=J.reversedDepthBuffer===!0&&Q.has("EXT_clip_control"),E=J.logarithmicDepthBuffer===!0&&h===!1;if(J.reversedDepthBuffer===!0&&h===!1)warn("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");if(J.logarithmicDepthBuffer===!0&&h===!0)warn("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const M=z.getParameter(z.MAX_TEXTURE_IMAGE_UNITS),S=z.getParameter(z.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=z.getParameter(z.MAX_TEXTURE_SIZE),D=z.getParameter(z.MAX_CUBE_MAP_TEXTURE_SIZE),B=z.getParameter(z.MAX_VERTEX_ATTRIBS),X=z.getParameter(z.MAX_VERTEX_UNIFORM_VECTORS),P=z.getParameter(z.MAX_VARYING_VECTORS),I=z.getParameter(z.MAX_FRAGMENT_UNIFORM_VECTORS),O=z.getParameter(z.MAX_SAMPLES),v=z.getParameter(z.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:G,getMaxPrecision:d,textureFormatReadable:U,textureTypeReadable:k,precision:C,logarithmicDepthBuffer:E,reversedDepthBuffer:h,maxTextures:M,maxVertexTextures:S,maxTextureSize:_,maxCubemapSize:D,maxAttributes:B,maxVertexUniforms:X,maxVaryings:P,maxFragmentUniforms:I,maxSamples:O,samples:v}}function v2(z){const Q=this;let J=null,$=0,Z=!1,G=!1;const U=new Plane,k=new Matrix3,d={value:null,needsUpdate:!1};this.uniform=d;this.numPlanes=0;this.numIntersection=0;this.init=function(h,E){const M=h.length!==0||E||$!==0||Z;Z=E;$=h.length;return M};this.beginShadows=function(){G=!0;g(null)};this.endShadows=function(){G=!1};this.setGlobalState=function(h,E){J=g(h,E,0)};this.setState=function(h,E,M){const{clippingPlanes:S,clipIntersection:_,clipShadows:D}=h,B=z.get(h);if(!Z||S===null||S.length===0||G&&!D)if(G)g(null);else C();else{const X=G?0:$,P=X*4;let I=B.clippingState||null;d.value=I;I=g(S,E,P,M);for(let O=0;O!==P;++O)I[O]=J[O];B.clippingState=I;this.numIntersection=_?this.numPlanes:0;this.numPlanes+=X}};function C(){if(d.value!==J){d.value=J;d.needsUpdate=$>0}Q.numPlanes=$;Q.numIntersection=0}function g(h,E,M,S){const _=h!==null?h.length:0;let D=null;if(_!==0){D=d.value;if(S!==!0||D===null){const B=M+_*4,X=E.matrixWorldInverse;k.getNormalMatrix(X);if(D===null||D.length<B)D=new Float32Array(B);for(let P=0,I=M;P!==_;++P,I+=4){U.copy(h[P]).applyMatrix4(X,k);U.normal.toArray(D,I);D[I+3]=U.constant}}d.value=D;d.needsUpdate=!0}Q.numPlanes=_;Q.numIntersection=0;return D}}class WebGLCubeRenderTarget extends WebGLRenderTarget{constructor(z=1,Q={}){super(z,z,Q);this.isWebGLCubeRenderTarget=!0;const J={width:z,height:z,depth:1},$=[J,J,J,J,J,J];this.texture=new CubeTexture($);this._setTextureOptions(Q);this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(z,Q){this.texture.type=Q.type;this.texture.colorSpace=Q.colorSpace;this.texture.generateMipmaps=Q.generateMipmaps;this.texture.minFilter=Q.minFilter;this.texture.magFilter=Q.magFilter;const J={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},$=new BoxGeometry(5,5,5),Z=new ShaderMaterial({name:"CubemapFromEquirect",uniforms:jJ(J.uniforms),vertexShader:J.vertexShader,fragmentShader:J.fragmentShader,side:BackSide,blending:NoBlending});Z.uniforms.tEquirect.value=Q;const G=new Mesh($,Z),U=Q.minFilter;if(Q.minFilter===LinearMipmapLinearFilter)Q.minFilter=LinearFilter;new CubeCamera(1,10,this).update(z,G);Q.minFilter=U;G.geometry.dispose();G.material.dispose();return this}clear(z,Q=!0,J=!0,$=!0){const Z=z.getRenderTarget();for(let G=0;G<6;G++){z.setRenderTarget(this,G);z.clear(Q,J,$)}z.setRenderTarget(Z)}}const eJ=256,T2=3,f2=20,zQ=256,JQ=16,h2=3,j2=new Vector3,x2=new Color;class PMREMGenerator{constructor(z){this._renderer=z;this._cubeSize=0;this._sourceTarget=null;this._cubeCamera=new CubeCamera(1,10,null);this._boxMesh=new Mesh(new BoxGeometry(5,5,5),null);this._cubemapMaterial=null;this._equirectMaterial=null;this._blurMaterial=null;this._ggxMaterial=null;this._integrationMaterial=null}fromScene(z,Q=0,J=0.1,$=100,Z={}){const{size:G=256,position:U=j2}=Z,k=this._renderer;this._setSize(G);const d=this._allocateTarget(),C=this._getSourceTarget(!0);if(Q>0)C.texture.mipmapsAutoUpdate=!1;const{autoClear:g,autoClearColor:h,autoClearDepth:E,autoClearStencil:M}=k,S=z.background;k.autoClear=!0;k.autoClearColor=!0;k.autoClearDepth=!0;k.autoClearStencil=!0;if(S===null)z.background=k.getClearColor(x2);const _=new CubeCamera(J,$,C);_.position.copy(U);_.update(k,z);k.autoClear=g;k.autoClearColor=h;k.autoClearDepth=E;k.autoClearStencil=M;z.background=S;if(Q>0){C.texture.mipmapsAutoUpdate=!0;this._blur(d,Q)}this._applyPMREM(d);return d}fromEquirectangular(z,Q=null){return this._fromTexture(z,Q)}fromCubemap(z,Q=null){return this._fromTexture(z,Q)}compileCubemapShader(){if(this._cubemapMaterial===null){this._cubemapMaterial=WQ();this._compileMaterial(this._cubemapMaterial)}}compileEquirectangularShader(){if(this._equirectMaterial===null){this._equirectMaterial=$Q();this._compileMaterial(this._equirectMaterial)}}dispose(){if(this._sourceTarget!==null)this._sourceTarget.dispose();if(this._cubemapMaterial!==null)this._cubemapMaterial.dispose();if(this._equirectMaterial!==null)this._equirectMaterial.dispose();if(this._blurMaterial!==null)this._blurMaterial.dispose();if(this._ggxMaterial!==null)this._ggxMaterial.dispose();if(this._integrationMaterial!==null)this._integrationMaterial.dispose();this._boxMesh.geometry.dispose()}static lodToRoughness(z,Q){return Q>0?1-Math.sqrt(1-z/Q):0}_setSize(z){this._cubeSize=Math.max(eJ,pQ(z))}_fromTexture(z,Q){if(z.mapping===CubeReflectionMapping||z.mapping===CubeRefractionMapping)this._setSize(z.image.length===0?eJ:z.image[0].width||z.image[0].image.width);else this._setSize(z.image.width/4);const J=Q||this._allocateTarget();this._textureToCubemap(z);this._applyPMREM(J);return J}_allocateTarget(){const z=this._cubeSize,Q=QQ(z,!1,!1),J=Math.log2(z)-T2;for(let $=0;$<=J;$++)Q.texture.mipmaps.push({width:z>>$,height:z>>$});Q.texture.name="PMREM";Q.texture.isPMREMTexture=!0;return Q}_getSourceTarget(z=!1){const Q=this._cubeSize,J=this._sourceTarget;if(J===null||J.width!==Q||z&&J.depthBuffer===!1){if(J!==null)J.dispose();this._sourceTarget=QQ(Q,!0,z)}return this._sourceTarget}_compileMaterial(z){this._boxMesh.material=z;this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(z,Q,J){const $=this._boxMesh,Z=this._cubeCamera;$.material=J;Z.renderTarget=z;Z.activeMipmapLevel=Q;const G=z.width>>Q;z.viewport.set(0,0,G,G);Z.update(this._renderer,$);z.viewport.set(0,0,z.width,z.height)}_textureToCubemap(z){let Q;if(z.mapping===CubeReflectionMapping||z.mapping===CubeRefractionMapping){if(this._cubemapMaterial===null)this._cubemapMaterial=WQ();Q=this._cubemapMaterial;Q.uniforms.flipEnvMap.value=z.isRenderTargetTexture===!1?-1:1}else{if(this._equirectMaterial===null)this._equirectMaterial=$Q();Q=this._equirectMaterial}Q.uniforms.envMap.value=z;this._renderCube(this._getSourceTarget(),0,Q)}_applyPMREM(z){if(this._ggxMaterial===null){this._ggxMaterial=_2();this._integrationMaterial=b2()}const Q=this._cubeSize,J=z.texture.mipmaps.length-1,$=this._ggxMaterial.uniforms;$.envMap.value=this._sourceTarget.texture;const Z=this._integrationMaterial.uniforms;Z.envMap.value=this._sourceTarget.texture;Z.sourceLod.value=Math.log2(Q/JQ);for(let G=0;G<=J;G++){const U=PMREMGenerator.lodToRoughness(G,J);if(G>J-h2){Z.roughness.value=U;this._renderCube(z,G,this._integrationMaterial)}else{const k=U>0?Math.log2(Q)+0.5*Math.log2(6/(zQ*Math.pow(U,4)))+0.5:0;$.roughness.value=U;$.lodBias.value=k;this._renderCube(z,G,this._ggxMaterial)}}}_blur(z,Q){if(this._blurMaterial===null)this._blurMaterial=d2();const J=this._blurMaterial,$=J.uniforms,Z=this._sourceTarget;$.sigma.value=Math.min(Q,Math.PI)/Math.SQRT2;$.envMap.value=Z.texture;this._renderCube(z,0,J);$.envMap.value=z.texture;this._renderCube(Z,0,J)}}function QQ(z,Q,J){return new WebGLCubeRenderTarget(z,{minFilter:LinearMipmapLinearFilter,generateMipmaps:Q,type:HalfFloatType,colorSpace:LinearSRGBColorSpace,depthBuffer:J})}function MJ(z,Q,J){return new ShaderMaterial({name:z,uniforms:Q,vertexShader:ShaderChunk.cube_vert,fragmentShader:J,side:BackSide,blending:NoBlending,depthTest:!1,depthWrite:!1})}function _2(){return MJ("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${zQ}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function b2(){return MJ("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:JQ}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function d2(){return MJ("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${f2}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function $Q(){return MJ("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function WQ(){return MJ("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function u2(z){let Q=new WeakMap,J=new WeakMap,$=null;function Z(E,M=!1){if(E===null||E===void 0)return null;if(M)return U(E);return G(E)}function G(E){if(E&&E.isTexture){const M=E.mapping;if(M===EquirectangularReflectionMapping||M===EquirectangularRefractionMapping)if(Q.has(E)){const S=Q.get(E).texture;return k(S,E.mapping)}else{const S=E.image;if(S&&S.height>0){const _=new WebGLCubeRenderTarget(S.height);_.fromEquirectangularTexture(z,E);Q.set(E,_);E.addEventListener("dispose",C);return k(_.texture,E.mapping)}else return null}}return E}function U(E){if(E&&E.isTexture&&E.isPMREMTexture!==!0){const M=E.mapping,S=M===EquirectangularReflectionMapping||M===EquirectangularRefractionMapping,_=M===CubeReflectionMapping||M===CubeRefractionMapping;if(S||_){let D=J.get(E);const B=D!==void 0?D.texture.pmremVersion:0;if(E.isRenderTargetTexture&&E.pmremVersion!==B){if($===null)$=new PMREMGenerator(z);D=S?$.fromEquirectangular(E,D):$.fromCubemap(E,D);D.texture.pmremVersion=E.pmremVersion;J.set(E,D);return D.texture}else if(D!==void 0)return D.texture;else{const X=E.image;if(S&&X&&X.height>0||_&&X&&d(X)){if($===null)$=new PMREMGenerator(z);D=S?$.fromEquirectangular(E):$.fromCubemap(E);D.texture.pmremVersion=E.pmremVersion;J.set(E,D);E.addEventListener("dispose",g);return D.texture}else return null}}}return E}function k(E,M){if(M===EquirectangularReflectionMapping)E.mapping=CubeReflectionMapping;else if(M===EquirectangularRefractionMapping)E.mapping=CubeRefractionMapping;return E}function d(E){let M=0;const S=6;for(let _=0;_<S;_++)if(E[_]!==void 0)M++;return M===S}function C(E){const M=E.target;M.removeEventListener("dispose",C);const S=Q.get(M);if(S!==void 0){Q.delete(M);S.dispose()}}function g(E){const M=E.target;M.removeEventListener("dispose",g);const S=J.get(M);if(S!==void 0){J.delete(M);S.dispose()}}function h(){Q=new WeakMap;J=new WeakMap;if($!==null){$.dispose();$=null}}return{get:Z,dispose:h}}function p2(z){const Q={};function J($){if(Q[$]!==void 0)return Q[$];const Z=z.getExtension($);Q[$]=Z;return Z}return{has:function($){return J($)!==null},init:function(){J("EXT_color_buffer_float");J("WEBGL_clip_cull_distance");J("OES_texture_float_linear");J("EXT_color_buffer_half_float");J("WEBGL_multisampled_render_to_texture");J("WEBGL_render_shared_exponent")},get:function($){const Z=J($);if(Z===null)warnOnce("WebGLRenderer: "+$+" extension not supported.");return Z}}}function g2(z,Q,J,$){const Z={},G=new WeakMap,U=new FinalizationRegistry((S)=>delete Z[S]);function k(S){d(S.target)}function d(S){if(S.index!==null)Q.remove(S.index);for(const D in S.attributes)Q.remove(S.attributes[D]);S.removeEventListener("dispose",k);delete Z[S.id];U.unregister(S);const _=G.get(S);if(_){Q.remove(_);G.delete(S)}$.releaseStatesOfGeometry(S);if(S.isInstancedBufferGeometry===!0)delete S._maxInstanceCount;J.memory.geometries--}function C(S,_){if(Z[_.id]!==void 0)return _;_.addEventListener("dispose",k);Z[_.id]=new WeakRef(_);U.register(_,_.id,_);J.memory.geometries++;return _}function g(S){const _=S.attributes;for(const D in _)Q.update(_[D],z.ARRAY_BUFFER)}function h(S){const _=S.index,D=S.attributes.position;let B=0;if(D===void 0)return;const X=_!==null?_.array.length:D.array.length/3-1,I=new(D.count>=65535?Uint32BufferAttribute:Uint16BufferAttribute)(Math.ceil(X/3)*6,1),O=I.array;if(_!==null){const q=_.array;B=_.version;for(let V=0,T=0;V<X;V+=3){const o=q[V+0],R=q[V+1],l=q[V+2];O[T++]=o;O[T++]=R;O[T++]=R;O[T++]=l;O[T++]=l;O[T++]=o}}else{B=D.version;for(let q=0,V=0;q<X;q+=3){const T=q+0,o=q+1,R=q+2;O[V++]=T;O[V++]=o;O[V++]=o;O[V++]=R;O[V++]=R;O[V++]=T}}I.version=B;const v=G.get(S);if(v)Q.remove(v);G.set(S,I)}function E(S){const _=G.get(S);if(_){const D=S.index;if(D!==null){if(_.version<D.version)h(S)}}else h(S);return G.get(S)}function M(){for(const S in Z){const _=Z[S].deref();if(_!==void 0)d(_)}}return{get:C,update:g,getWireframeAttribute:E,dispose:M}}function l2(z,Q,J){let $;function Z(h){$=h}let G,U;function k(h){G=h.type;U=h.bytesPerElement}function d(h,E){z.drawElements($,E,G,h*U);J.update(E,$,1)}function C(h,E,M){if(M===0)return;z.drawElementsInstanced($,E,G,h*U,M);J.update(E,$,M)}function g(h,E,M){if(M===0)return;Q.get("WEBGL_multi_draw").multiDrawElementsWEBGL($,E,0,G,h,0,M);let _=0;for(let D=0;D<M;D++)_+=E[D];J.update(_,$,1)}this.setMode=Z;this.setIndex=k;this.render=d;this.renderInstances=C;this.renderMultiDraw=g}function m2(z){const Q={geometries:0,textures:0},J={frame:0,calls:0,triangles:0,points:0,lines:0};function $(G,U,k){J.calls++;switch(U){case z.TRIANGLES:J.triangles+=k*(G/3);break;case z.LINES:J.lines+=k*(G/2);break;case z.LINE_STRIP:J.lines+=k*(G-1);break;case z.LINE_LOOP:J.lines+=k*G;break;case z.POINTS:J.points+=k*G;break;default:error("WebGLInfo: Unknown draw mode:",U);break}}function Z(){J.calls=0;J.triangles=0;J.points=0;J.lines=0}return{memory:Q,render:J,programs:null,autoReset:!0,reset:Z,update:$}}function c2(z,Q,J){const $=new WeakMap,Z=new Vector4;function G(U,k,d){const C=U.morphTargetInfluences,g=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,h=g!==void 0?g.length:0;let E=$.get(k);if(E===void 0||E.count!==h){let T=function(){q.dispose();$.delete(k);k.removeEventListener("dispose",T)};if(E!==void 0)E.texture.dispose();const M=k.morphAttributes.position!==void 0,S=k.morphAttributes.normal!==void 0,_=k.morphAttributes.color!==void 0,D=k.morphAttributes.position||[],B=k.morphAttributes.normal||[],X=k.morphAttributes.color||[];let P=0;if(M===!0)P=1;if(S===!0)P=2;if(_===!0)P=3;let I=k.attributes.position.count*P,O=1;if(I>Q.maxTextureSize){O=Math.ceil(I/Q.maxTextureSize);I=Q.maxTextureSize}const v=new Float32Array(I*O*4*h),q=new DataArrayTexture(v,I,O,h);q.type=FloatType;q.needsUpdate=!0;const V=P*4;for(let o=0;o<h;o++){const R=D[o],l=B[o],Bz=X[o],F=I*O*4*o;for(let s=0;s<R.count;s++){const a=s*V;if(M===!0){Z.fromBufferAttribute(R,s);v[F+a+0]=Z.x;v[F+a+1]=Z.y;v[F+a+2]=Z.z;v[F+a+3]=0}if(S===!0){Z.fromBufferAttribute(l,s);v[F+a+4]=Z.x;v[F+a+5]=Z.y;v[F+a+6]=Z.z;v[F+a+7]=0}if(_===!0){Z.fromBufferAttribute(Bz,s);v[F+a+8]=Z.x;v[F+a+9]=Z.y;v[F+a+10]=Z.z;v[F+a+11]=Bz.itemSize===4?Z.w:1}}}E={count:h,texture:q,size:new Vector2(I,O)};$.set(k,E);k.addEventListener("dispose",T)}if(U.isInstancedMesh===!0&&U.morphTexture!==null)d.getUniforms().setValue(z,"morphTexture",U.morphTexture,J);else{let M=0;for(let _=0;_<C.length;_++)M+=C[_];const S=k.morphTargetsRelative?1:1-M;d.getUniforms().setValue(z,"morphTargetBaseInfluence",S);d.getUniforms().setValue(z,"morphTargetInfluences",C)}d.getUniforms().setValue(z,"morphTargetsTexture",E.texture,J);d.getUniforms().setValue(z,"morphTargetsTextureSize",E.size)}return{update:G}}function n2(z,Q,J,$,Z){let G=new WeakMap;function U(C){const g=Z.render.frame,h=C.geometry,E=Q.get(C,h);if(G.get(E)!==g){Q.update(E);G.set(E,g)}if(C.isInstancedMesh){if(C.hasEventListener("dispose",d)===!1)C.addEventListener("dispose",d);if(G.get(C)!==g){J.update(C.instanceMatrix,z.ARRAY_BUFFER);if(C.instanceColor!==null)J.update(C.instanceColor,z.ARRAY_BUFFER);G.set(C,g)}}if(C.isSkinnedMesh){const M=C.skeleton;if(G.get(M)!==g){M.update();G.set(M,g)}}return E}function k(){G=new WeakMap}function d(C){const g=C.target;g.removeEventListener("dispose",d);$.releaseStatesOfObject(g);J.remove(g.instanceMatrix);if(g.instanceColor!==null)J.remove(g.instanceColor)}return{update:U,dispose:k}}const o2={[LinearToneMapping]:"LINEAR_TONE_MAPPING",[ReinhardToneMapping]:"REINHARD_TONE_MAPPING",[CineonToneMapping]:"CINEON_TONE_MAPPING",[ACESFilmicToneMapping]:"ACES_FILMIC_TONE_MAPPING",[AgXToneMapping]:"AGX_TONE_MAPPING",[NeutralToneMapping]:"NEUTRAL_TONE_MAPPING",[CustomToneMapping]:"CUSTOM_TONE_MAPPING"};function s2(z,Q,J,$,Z,G){const U=new WebGLRenderTarget(Q,J,{type:z,depthBuffer:Z,stencilBuffer:G,samples:$?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let k=null,d=null,C=null;const g=new BufferGeometry;g.setAttribute("position",new Float32BufferAttribute([-1,3,0,-1,-1,0,3,-1,0],3));g.setAttribute("uv",new Float32BufferAttribute([0,2,0,0,2,0],2));const h=new RawShaderMaterial({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),E=new Mesh(g,h),M=new OrthographicCamera(-1,1,1,-1,0,1);let S=null,_=null,D=!1,B,X=null,P=[],I=!1;this.setSize=function(O,v){U.setSize(O,v);if(k!==null)k.setSize(O,v);if(d!==null)d.setSize(O,v);for(let q=0;q<P.length;q++){const V=P[q];if(V.setSize)V.setSize(O,v)}};this.setEffects=function(O){P=O;I=P.length>0&&P[0].isRenderPass===!0;const{width:v,height:q}=U;if(P.length>0&&k===null){k=new WebGLRenderTarget(v,q,{type:HalfFloatType,depthBuffer:!1,stencilBuffer:!1});d=new WebGLRenderTarget(v,q,{type:HalfFloatType,depthBuffer:!1,stencilBuffer:!1})}const V=Z===!0&&P.some((T)=>T.needsDepthTexture===!0);if(V!==(U.depthTexture!==null)){if(V===!0&&C===null){C=new DepthTexture(v,q);if(G===!0){C.format=DepthStencilFormat;C.type=UnsignedInt248Type}}U.dispose();U.depthTexture=V?C:null;U.resolveDepthBuffer=V;U.storeMultisampledDepthBuffer=V}for(let T=0;T<P.length;T++){const o=P[T];if(o.setSize)o.setSize(v,q);if(V&&o.needsDepthTexture===!0&&o.setDepthTexture)o.setDepthTexture(C)}};this.begin=function(O,v){if(D)return!1;if(O.toneMapping===NoToneMapping&&P.length===0)return!1;X=v;if(v!==null){const{width:q,height:V}=v;if(U.width!==q||U.height!==V)this.setSize(q,V)}if(I===!1)O.setRenderTarget(U);B=O.toneMapping;O.toneMapping=NoToneMapping;return!0};this.hasRenderPass=function(){return I};this.end=function(O,v){O.toneMapping=B;D=!0;let q=U,V=k;for(let T=0;T<P.length;T++){const o=P[T];if(o.enabled===!1)continue;o.render(O,V,q,v);if(o.needsSwap!==!1){q=V;V=V===k?d:k}}if(S!==O.outputColorSpace||_!==O.toneMapping){S=O.outputColorSpace;_=O.toneMapping;h.defines={};if(ColorManagement.getTransfer(S)===SRGBTransfer)h.defines.SRGB_TRANSFER="";const T=o2[_];if(T)h.defines[T]="";h.needsUpdate=!0}h.uniforms.tDiffuse.value=q.texture;O.setRenderTarget(X);O.render(E,M);X=null;D=!1};this.isCompositing=function(){return D};this.dispose=function(){U.dispose();if(k!==null)k.dispose();if(d!==null)d.dispose();g.dispose();h.dispose()}}const KQ=new Texture,qQ=new DepthTexture(1,1),BQ=new CubeDepthTexture(1),GQ=new DataArrayTexture,DQ=new Data3DTexture,NQ=new CubeTexture,ZQ=[],UQ=[],VQ=new Float32Array(16),YQ=new Float32Array(9),kQ=new Float32Array(4);function OJ(z,Q,J){const $=z[0];if($<=0||$>0)return z;const Z=Q*J;let G=ZQ[Z];if(G===void 0){G=new Float32Array(Z);ZQ[Z]=G}if(Q!==0){$.toArray(G,0);for(let U=1,k=0;U!==Q;++U){k+=J;z[U].toArray(G,k)}}return G}function iz(z,Q){if(z.length!==Q.length)return!1;for(let J=0,$=z.length;J<$;J++)if(z[J]!==Q[J])return!1;return!0}function az(z,Q){for(let J=0,$=Q.length;J<$;J++)z[J]=Q[J]}function PJ(z,Q){let J=UQ[Q];if(J===void 0){J=new Int32Array(Q);UQ[Q]=J}for(let $=0;$!==Q;++$)J[$]=z.allocateTextureUnit();return J}function i2(z,Q){const J=this.cache;if(J[0]===Q)return;z.uniform1f(this.addr,Q);J[0]=Q}function a2(z,Q){const J=this.cache;if(Q.x!==void 0){if(J[0]!==Q.x||J[1]!==Q.y){z.uniform2f(this.addr,Q.x,Q.y);J[0]=Q.x;J[1]=Q.y}}else{if(iz(J,Q))return;z.uniform2fv(this.addr,Q);az(J,Q)}}function t2(z,Q){const J=this.cache;if(Q.x!==void 0){if(J[0]!==Q.x||J[1]!==Q.y||J[2]!==Q.z){z.uniform3f(this.addr,Q.x,Q.y,Q.z);J[0]=Q.x;J[1]=Q.y;J[2]=Q.z}}else if(Q.r!==void 0){if(J[0]!==Q.r||J[1]!==Q.g||J[2]!==Q.b){z.uniform3f(this.addr,Q.r,Q.g,Q.b);J[0]=Q.r;J[1]=Q.g;J[2]=Q.b}}else{if(iz(J,Q))return;z.uniform3fv(this.addr,Q);az(J,Q)}}function r2(z,Q){const J=this.cache;if(Q.x!==void 0){if(J[0]!==Q.x||J[1]!==Q.y||J[2]!==Q.z||J[3]!==Q.w){z.uniform4f(this.addr,Q.x,Q.y,Q.z,Q.w);J[0]=Q.x;J[1]=Q.y;J[2]=Q.z;J[3]=Q.w}}else{if(iz(J,Q))return;z.uniform4fv(this.addr,Q);az(J,Q)}}function e2(z,Q){const J=this.cache,$=Q.elements;if($===void 0){if(iz(J,Q))return;z.uniformMatrix2fv(this.addr,!1,Q);az(J,Q)}else{if(iz(J,$))return;kQ.set($);z.uniformMatrix2fv(this.addr,!1,kQ);az(J,$)}}function z5(z,Q){const J=this.cache,$=Q.elements;if($===void 0){if(iz(J,Q))return;z.uniformMatrix3fv(this.addr,!1,Q);az(J,Q)}else{if(iz(J,$))return;YQ.set($);z.uniformMatrix3fv(this.addr,!1,YQ);az(J,$)}}function J5(z,Q){const J=this.cache,$=Q.elements;if($===void 0){if(iz(J,Q))return;z.uniformMatrix4fv(this.addr,!1,Q);az(J,Q)}else{if(iz(J,$))return;VQ.set($);z.uniformMatrix4fv(this.addr,!1,VQ);az(J,$)}}function Q5(z,Q){const J=this.cache;if(J[0]===Q)return;z.uniform1i(this.addr,Q);J[0]=Q}function $5(z,Q){const J=this.cache;if(Q.x!==void 0){if(J[0]!==Q.x||J[1]!==Q.y){z.uniform2i(this.addr,Q.x,Q.y);J[0]=Q.x;J[1]=Q.y}}else{if(iz(J,Q))return;z.uniform2iv(this.addr,Q);az(J,Q)}}function W5(z,Q){const J=this.cache;if(Q.x!==void 0){if(J[0]!==Q.x||J[1]!==Q.y||J[2]!==Q.z){z.uniform3i(this.addr,Q.x,Q.y,Q.z);J[0]=Q.x;J[1]=Q.y;J[2]=Q.z}}else{if(iz(J,Q))return;z.uniform3iv(this.addr,Q);az(J,Q)}}function K5(z,Q){const J=this.cache;if(Q.x!==void 0){if(J[0]!==Q.x||J[1]!==Q.y||J[2]!==Q.z||J[3]!==Q.w){z.uniform4i(this.addr,Q.x,Q.y,Q.z,Q.w);J[0]=Q.x;J[1]=Q.y;J[2]=Q.z;J[3]=Q.w}}else{if(iz(J,Q))return;z.uniform4iv(this.addr,Q);az(J,Q)}}function q5(z,Q){const J=this.cache;if(J[0]===Q)return;z.uniform1ui(this.addr,Q);J[0]=Q}function B5(z,Q){const J=this.cache;if(Q.x!==void 0){if(J[0]!==Q.x||J[1]!==Q.y){z.uniform2ui(this.addr,Q.x,Q.y);J[0]=Q.x;J[1]=Q.y}}else{if(iz(J,Q))return;z.uniform2uiv(this.addr,Q);az(J,Q)}}function G5(z,Q){const J=this.cache;if(Q.x!==void 0){if(J[0]!==Q.x||J[1]!==Q.y||J[2]!==Q.z){z.uniform3ui(this.addr,Q.x,Q.y,Q.z);J[0]=Q.x;J[1]=Q.y;J[2]=Q.z}}else{if(iz(J,Q))return;z.uniform3uiv(this.addr,Q);az(J,Q)}}function D5(z,Q){const J=this.cache;if(Q.x!==void 0){if(J[0]!==Q.x||J[1]!==Q.y||J[2]!==Q.z||J[3]!==Q.w){z.uniform4ui(this.addr,Q.x,Q.y,Q.z,Q.w);J[0]=Q.x;J[1]=Q.y;J[2]=Q.z;J[3]=Q.w}}else{if(iz(J,Q))return;z.uniform4uiv(this.addr,Q);az(J,Q)}}function vJ(z){if(z.version===0){z.compareFunction=AlwaysCompare;z.needsUpdate=!0}return z}function N5(z,Q,J){const $=this.cache,Z=J.allocateTextureUnit();if($[0]!==Z){z.uniform1i(this.addr,Z);$[0]=Z}let G;if(this.type===z.SAMPLER_2D_SHADOW)G=vJ(qQ);else G=KQ;J.setTexture2D(Q||G,Z)}function Z5(z,Q,J){const $=this.cache,Z=J.allocateTextureUnit();if($[0]!==Z){z.uniform1i(this.addr,Z);$[0]=Z}J.setTexture3D(Q||DQ,Z)}function U5(z,Q,J){const $=this.cache,Z=J.allocateTextureUnit();if($[0]!==Z){z.uniform1i(this.addr,Z);$[0]=Z}let G;if(this.type===z.SAMPLER_CUBE_SHADOW)G=vJ(BQ);else G=NQ;J.setTextureCube(Q||G,Z)}function V5(z,Q,J){const $=this.cache,Z=J.allocateTextureUnit();if($[0]!==Z){z.uniform1i(this.addr,Z);$[0]=Z}J.setTexture2DArray(Q||GQ,Z)}function Y5(z){switch(z){case 5126:return i2;case 35664:return a2;case 35665:return t2;case 35666:return r2;case 35674:return e2;case 35675:return z5;case 35676:return J5;case 5124:case 35670:return Q5;case 35667:case 35671:return $5;case 35668:case 35672:return W5;case 35669:case 35673:return K5;case 5125:return q5;case 36294:return B5;case 36295:return G5;case 36296:return D5;case 35678:case 36198:case 36298:case 36306:case 35682:return N5;case 35679:case 36299:case 36307:return Z5;case 35680:case 36300:case 36308:case 36293:return U5;case 36289:case 36303:case 36311:case 36292:return V5}}function k5(z,Q){z.uniform1fv(this.addr,Q)}function I5(z,Q){const J=OJ(Q,this.size,2);z.uniform2fv(this.addr,J)}function H5(z,Q){const J=OJ(Q,this.size,3);z.uniform3fv(this.addr,J)}function X5(z,Q){const J=OJ(Q,this.size,4);z.uniform4fv(this.addr,J)}function E5(z,Q){const J=OJ(Q,this.size,4);z.uniformMatrix2fv(this.addr,!1,J)}function A5(z,Q){const J=OJ(Q,this.size,9);z.uniformMatrix3fv(this.addr,!1,J)}function O5(z,Q){const J=OJ(Q,this.size,16);z.uniformMatrix4fv(this.addr,!1,J)}function F5(z,Q){z.uniform1iv(this.addr,Q)}function M5(z,Q){z.uniform2iv(this.addr,Q)}function L5(z,Q){z.uniform3iv(this.addr,Q)}function y5(z,Q){z.uniform4iv(this.addr,Q)}function w5(z,Q){z.uniform1uiv(this.addr,Q)}function C5(z,Q){z.uniform2uiv(this.addr,Q)}function S5(z,Q){z.uniform3uiv(this.addr,Q)}function R5(z,Q){z.uniform4uiv(this.addr,Q)}function P5(z,Q,J){const $=this.cache,Z=Q.length,G=PJ(J,Z);if(!iz($,G)){z.uniform1iv(this.addr,G);az($,G)}let U;if(this.type===z.SAMPLER_2D_SHADOW)U=vJ(qQ);else U=KQ;for(let k=0;k!==Z;++k)J.setTexture2D(Q[k]||U,G[k])}function v5(z,Q,J){const $=this.cache,Z=Q.length,G=PJ(J,Z);if(!iz($,G)){z.uniform1iv(this.addr,G);az($,G)}for(let U=0;U!==Z;++U)J.setTexture3D(Q[U]||DQ,G[U])}function T5(z,Q,J){const $=this.cache,Z=Q.length,G=PJ(J,Z);if(!iz($,G)){z.uniform1iv(this.addr,G);az($,G)}let U;if(this.type===z.SAMPLER_CUBE_SHADOW)U=vJ(BQ);else U=NQ;for(let k=0;k!==Z;++k)J.setTextureCube(Q[k]||U,G[k])}function f5(z,Q,J){const $=this.cache,Z=Q.length,G=PJ(J,Z);if(!iz($,G)){z.uniform1iv(this.addr,G);az($,G)}for(let U=0;U!==Z;++U)J.setTexture2DArray(Q[U]||GQ,G[U])}function h5(z){switch(z){case 5126:return k5;case 35664:return I5;case 35665:return H5;case 35666:return X5;case 35674:return E5;case 35675:return A5;case 35676:return O5;case 5124:case 35670:return F5;case 35667:case 35671:return M5;case 35668:case 35672:return L5;case 35669:case 35673:return y5;case 5125:return w5;case 36294:return C5;case 36295:return S5;case 36296:return R5;case 35678:case 36198:case 36298:case 36306:case 35682:return P5;case 35679:case 36299:case 36307:return v5;case 35680:case 36300:case 36308:case 36293:return T5;case 36289:case 36303:case 36311:case 36292:return f5}}class RQ{constructor(z,Q,J){this.id=z;this.addr=J;this.cache=[];this.type=Q.type;this.setValue=Y5(Q.type)}}class PQ{constructor(z,Q,J){this.id=z;this.addr=J;this.cache=[];this.type=Q.type;this.size=Q.size;this.setValue=h5(Q.type)}}class vQ{constructor(z){this.id=z;this.seq=[];this.map={}}setValue(z,Q,J){const $=this.seq;for(let Z=0,G=$.length;Z!==G;++Z){const U=$[Z];U.setValue(z,Q[U.id],J)}}}const xJ=/(\w+)(\])?(\[|\.)?/g;function IQ(z,Q){z.seq.push(Q);z.map[Q.id]=Q}function j5(z,Q,J){const $=z.name,Z=$.length;xJ.lastIndex=0;while(!0){const G=xJ.exec($),U=xJ.lastIndex;let k=G[1];const d=G[2]==="]",C=G[3];if(d)k=k|0;if(C===void 0||C==="["&&U+2===Z){IQ(J,C===void 0?new RQ(k,z,Q):new PQ(k,z,Q));break}else{let h=J.map[k];if(h===void 0){h=new vQ(k);IQ(J,h)}J=h}}}class wJ{constructor(z,Q){this.seq=[];this.map={};const J=z.getProgramParameter(Q,z.ACTIVE_UNIFORMS);for(let G=0;G<J;++G){const U=z.getActiveUniform(Q,G),k=z.getUniformLocation(Q,U.name);j5(U,k,this)}const $=[],Z=[];for(const G of this.seq)if(G.type===z.SAMPLER_2D_SHADOW||G.type===z.SAMPLER_CUBE_SHADOW||G.type===z.SAMPLER_2D_ARRAY_SHADOW)$.push(G);else Z.push(G);if($.length>0)this.seq=$.concat(Z)}setValue(z,Q,J,$){const Z=this.map[Q];if(Z!==void 0)Z.setValue(z,J,$)}setOptional(z,Q,J){const $=Q[J];if($!==void 0)this.setValue(z,J,$)}static upload(z,Q,J,$){for(let Z=0,G=Q.length;Z!==G;++Z){const U=Q[Z],k=J[U.id];if(k.needsUpdate!==!1)U.setValue(z,k.value,$)}}static seqWithValue(z,Q){const J=[];for(let $=0,Z=z.length;$!==Z;++$){const G=z[$];if(G.id in Q)J.push(G)}return J}}function HQ(z,Q,J){const $=z.createShader(Q);z.shaderSource($,J);z.compileShader($);return $}const x5=37297;let _5=0;function b5(z,Q){const J=z.split(`
`),$=[],Z=Math.max(Q-6,0),G=Math.min(Q+6,J.length);for(let U=Z;U<G;U++){const k=U+1;$.push(`${k===Q?">":" "} ${k}: ${J[U]}`)}return $.join(`
`)}const XQ=new Matrix3;function d5(z){ColorManagement._getMatrix(XQ,ColorManagement.workingColorSpace,z);const Q=`mat3( ${XQ.elements.map((J)=>J.toFixed(4))} )`;switch(ColorManagement.getTransfer(z)){case LinearTransfer:return[Q,"LinearTransferOETF"];case SRGBTransfer:return[Q,"sRGBTransferOETF"];default:warn("WebGLProgram: Unsupported color space: ",z);return[Q,"LinearTransferOETF"]}}function EQ(z,Q,J){const $=z.getShaderParameter(Q,z.COMPILE_STATUS),G=(z.getShaderInfoLog(Q)||"").trim();if($&&G==="")return"";const U=/ERROR: 0:(\d+)/.exec(G);if(U){const k=parseInt(U[1]);return J.toUpperCase()+`

`+G+`

`+b5(z.getShaderSource(Q),k)}else return G}function u5(z,Q){const J=d5(Q);return[`vec4 ${z}( vec4 value ) {`,`	return ${J[1]}( vec4( ${J[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const p5={[LinearToneMapping]:"Linear",[ReinhardToneMapping]:"Reinhard",[CineonToneMapping]:"Cineon",[ACESFilmicToneMapping]:"ACESFilmic",[AgXToneMapping]:"AgX",[NeutralToneMapping]:"Neutral",[CustomToneMapping]:"Custom"};function g5(z,Q){const J=p5[Q];if(J===void 0){warn("WebGLProgram: Unsupported toneMapping:",Q);return"vec3 "+z+"( vec3 color ) { return LinearToneMapping( color ); }"}return"vec3 "+z+"( vec3 color ) { return "+J+"ToneMapping( color ); }"}const TJ=new Vector3;function l5(){ColorManagement.getLuminanceCoefficients(TJ);const z=TJ.x.toFixed(4),Q=TJ.y.toFixed(4),J=TJ.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${z}, ${Q}, ${J} );`,"\treturn dot( weights, rgb );","}"].join(`
`)}function m5(z){return[z.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",z.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(LJ).join(`
`)}function c5(z){const Q=[];for(const J in z){const $=z[J];if($===!1)continue;Q.push("#define "+J+" "+$)}return Q.join(`
`)}function n5(z,Q){const J={},$=z.getProgramParameter(Q,z.ACTIVE_ATTRIBUTES);for(let Z=0;Z<$;Z++){const G=z.getActiveAttrib(Q,Z),U=G.name;let k=1;if(G.type===z.FLOAT_MAT2)k=2;if(G.type===z.FLOAT_MAT3)k=3;if(G.type===z.FLOAT_MAT4)k=4;J[U]={type:G.type,location:z.getAttribLocation(Q,U),locationSize:k}}return J}function LJ(z){return z!==""}function AQ(z,Q){const J=Q.numSpotLightShadows+Q.numSpotLightMaps-Q.numSpotLightShadowsWithMaps;return z.replace(/NUM_SUN_LIGHTS/g,Q.numSunLights).replace(/NUM_DIR_LIGHTS/g,Q.numDirLights).replace(/NUM_SPOT_LIGHTS/g,Q.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,Q.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,J).replace(/NUM_RECT_AREA_LIGHTS/g,Q.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,Q.numPointLights).replace(/NUM_HEMI_LIGHTS/g,Q.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,Q.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,Q.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,Q.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,Q.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,Q.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,Q.numLightProbeGrids)}function OQ(z,Q){return z.replace(/NUM_CLIPPING_PLANES/g,Q.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,Q.numClippingPlanes-Q.numClipIntersection)}const o5=/^[ \t]*#include +<([\w\d./]+)>/gm;function _J(z){return z.replace(o5,s5)}function s5(z,Q){const J=ShaderChunk[Q];if(J===void 0)throw Error("THREE.WebGLProgram: Can not resolve #include <"+Q+">");return _J(J)}const i5=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function FQ(z){return z.replace(i5,a5)}function a5(z,Q,J,$){let Z="";for(let G=parseInt(Q);G<parseInt(J);G++)Z+=$.replace(/\[\s*i\s*\]/g,"[ "+G+" ]").replace(/UNROLLED_LOOP_INDEX/g,G);return Z}function MQ(z){let Q=`precision ${z.precision} float;
	precision ${z.precision} int;
	precision ${z.precision} sampler2D;
	precision ${z.precision} samplerCube;
	precision ${z.precision} sampler3D;
	precision ${z.precision} sampler2DArray;
	precision ${z.precision} sampler2DShadow;
	precision ${z.precision} samplerCubeShadow;
	precision ${z.precision} sampler2DArrayShadow;
	precision ${z.precision} isampler2D;
	precision ${z.precision} isampler3D;
	precision ${z.precision} isamplerCube;
	precision ${z.precision} isampler2DArray;
	precision ${z.precision} usampler2D;
	precision ${z.precision} usampler3D;
	precision ${z.precision} usamplerCube;
	precision ${z.precision} usampler2DArray;
	`;if(z.precision==="highp")Q+=`
#define HIGH_PRECISION`;else if(z.precision==="mediump")Q+=`
#define MEDIUM_PRECISION`;else if(z.precision==="lowp")Q+=`
#define LOW_PRECISION`;return Q}const t5={[PCFShadowMap]:"SHADOWMAP_TYPE_PCF",[VSMShadowMap]:"SHADOWMAP_TYPE_VSM"};function r5(z){return t5[z.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const e5={[CubeRefractionMapping]:"ENVMAP_MODE_REFRACTION"};function z6(z){if(z.envMap===!1)return"ENVMAP_MODE_REFLECTION";return e5[z.envMapMode]||"ENVMAP_MODE_REFLECTION"}const J6={[MultiplyOperation]:"ENVMAP_BLENDING_MULTIPLY",[MixOperation]:"ENVMAP_BLENDING_MIX",[AddOperation]:"ENVMAP_BLENDING_ADD"};function Q6(z){if(z.envMap===!1)return"ENVMAP_BLENDING_NONE";return J6[z.combine]||"ENVMAP_BLENDING_NONE"}function $6(z,Q,J,$){const Z=z.getContext(),G=J.defines;let{vertexShader:U,fragmentShader:k}=J;const d=r5(J),C=J.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",g=z6(J),h=Q6(J),E=m5(J),M=c5(G),S=Z.createProgram();let _,D,B=J.glslVersion?"#version "+J.glslVersion+`
`:"";if(J.isRawShaderMaterial){_=["#define SHADER_TYPE "+J.shaderType,"#define SHADER_NAME "+J.shaderName,M].filter(LJ).join(`
`);if(_.length>0)_+=`
`;D=["#define SHADER_TYPE "+J.shaderType,"#define SHADER_NAME "+J.shaderName,M].filter(LJ).join(`
`);if(D.length>0)D+=`
`}else{_=[MQ(J),"#define SHADER_TYPE "+J.shaderType,"#define SHADER_NAME "+J.shaderName,M,J.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",J.batching?"#define USE_BATCHING":"",J.batchingColor?"#define USE_BATCHING_COLOR":"",J.instancing?"#define USE_INSTANCING":"",J.instancingColor?"#define USE_INSTANCING_COLOR":"",J.instancingMorph?"#define USE_INSTANCING_MORPH":"",J.useFog&&J.fog?"#define USE_FOG":"",J.useFog&&J.fogExp2?"#define FOG_EXP2":"",J.map?"#define USE_MAP":"",J.envMap?"#define USE_ENVMAP":"",J.envMap?"#define "+g:"",J.lightMap?"#define USE_LIGHTMAP":"",J.aoMap?"#define USE_AOMAP":"",J.bumpMap?"#define USE_BUMPMAP":"",J.normalMap?"#define USE_NORMALMAP":"",J.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",J.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",J.displacementMap?"#define USE_DISPLACEMENTMAP":"",J.emissiveMap?"#define USE_EMISSIVEMAP":"",J.anisotropy?"#define USE_ANISOTROPY":"",J.anisotropyMap?"#define USE_ANISOTROPYMAP":"",J.clearcoatMap?"#define USE_CLEARCOATMAP":"",J.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",J.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",J.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",J.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",J.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",J.specularMap?"#define USE_SPECULARMAP":"",J.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",J.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",J.roughnessMap?"#define USE_ROUGHNESSMAP":"",J.metalnessMap?"#define USE_METALNESSMAP":"",J.alphaMap?"#define USE_ALPHAMAP":"",J.alphaHash?"#define USE_ALPHAHASH":"",J.transmission?"#define USE_TRANSMISSION":"",J.transmissionMap?"#define USE_TRANSMISSIONMAP":"",J.thicknessMap?"#define USE_THICKNESSMAP":"",J.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",J.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",J.mapUv?"#define MAP_UV "+J.mapUv:"",J.alphaMapUv?"#define ALPHAMAP_UV "+J.alphaMapUv:"",J.lightMapUv?"#define LIGHTMAP_UV "+J.lightMapUv:"",J.aoMapUv?"#define AOMAP_UV "+J.aoMapUv:"",J.emissiveMapUv?"#define EMISSIVEMAP_UV "+J.emissiveMapUv:"",J.bumpMapUv?"#define BUMPMAP_UV "+J.bumpMapUv:"",J.normalMapUv?"#define NORMALMAP_UV "+J.normalMapUv:"",J.displacementMapUv?"#define DISPLACEMENTMAP_UV "+J.displacementMapUv:"",J.metalnessMapUv?"#define METALNESSMAP_UV "+J.metalnessMapUv:"",J.roughnessMapUv?"#define ROUGHNESSMAP_UV "+J.roughnessMapUv:"",J.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+J.anisotropyMapUv:"",J.clearcoatMapUv?"#define CLEARCOATMAP_UV "+J.clearcoatMapUv:"",J.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+J.clearcoatNormalMapUv:"",J.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+J.clearcoatRoughnessMapUv:"",J.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+J.diffuseRoughnessMapUv:"",J.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+J.iridescenceMapUv:"",J.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+J.iridescenceThicknessMapUv:"",J.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+J.sheenColorMapUv:"",J.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+J.sheenRoughnessMapUv:"",J.specularMapUv?"#define SPECULARMAP_UV "+J.specularMapUv:"",J.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+J.specularColorMapUv:"",J.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+J.specularIntensityMapUv:"",J.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+J.transmissionMapUv:"",J.thicknessMapUv?"#define THICKNESSMAP_UV "+J.thicknessMapUv:"",J.vertexTangents&&J.flatShading===!1?"#define USE_TANGENT":"",J.vertexNormals?"#define HAS_NORMAL":"",J.vertexColors?"#define USE_COLOR":"",J.vertexAlphas?"#define USE_COLOR_ALPHA":"",J.vertexUv1s?"#define USE_UV1":"",J.vertexUv2s?"#define USE_UV2":"",J.vertexUv3s?"#define USE_UV3":"",J.pointsUvs?"#define USE_POINTS_UV":"",J.flatShading?"#define FLAT_SHADED":"",J.skinning?"#define USE_SKINNING":"",J.morphTargets?"#define USE_MORPHTARGETS":"",J.morphNormals&&J.flatShading===!1?"#define USE_MORPHNORMALS":"",J.morphColors?"#define USE_MORPHCOLORS":"",J.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+J.morphTextureStride:"",J.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+J.morphTargetsCount:"",J.doubleSided?"#define DOUBLE_SIDED":"",J.flipSided?"#define FLIP_SIDED":"",J.shadowMapEnabled?"#define USE_SHADOWMAP":"",J.shadowMapEnabled?"#define "+d:"",J.sizeAttenuation?"#define USE_SIZEATTENUATION":"",J.numLightProbes>0?"#define USE_LIGHT_PROBES":"",J.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",J.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","\tattribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","\tattribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","\tuniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","\tattribute vec2 uv1;","#endif","#ifdef USE_UV2","\tattribute vec2 uv2;","#endif","#ifdef USE_UV3","\tattribute vec2 uv3;","#endif","#ifdef USE_TANGENT","\tattribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","\tattribute vec4 color;","#elif defined( USE_COLOR )","\tattribute vec3 color;","#endif","#ifdef USE_SKINNING","\tattribute vec4 skinIndex;","\tattribute vec4 skinWeight;","#endif",`
`].filter(LJ).join(`
`);D=[MQ(J),"#define SHADER_TYPE "+J.shaderType,"#define SHADER_NAME "+J.shaderName,M,J.useFog&&J.fog?"#define USE_FOG":"",J.useFog&&J.fogExp2?"#define FOG_EXP2":"",J.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",J.map?"#define USE_MAP":"",J.matcap?"#define USE_MATCAP":"",J.envMap?"#define USE_ENVMAP":"",J.envMap?"#define "+C:"",J.envMap?"#define "+g:"",J.envMap?"#define "+h:"",J.envMapPMREM?"#define ENVMAP_MAX_LOD "+J.envMapMaxLod+".0":"",J.envMapPMREM?"#define ENVMAP_SIZE "+J.envMapSize+".0":"",J.lightMap?"#define USE_LIGHTMAP":"",J.aoMap?"#define USE_AOMAP":"",J.bumpMap?"#define USE_BUMPMAP":"",J.normalMap?"#define USE_NORMALMAP":"",J.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",J.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",J.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",J.emissiveMap?"#define USE_EMISSIVEMAP":"",J.anisotropy?"#define USE_ANISOTROPY":"",J.anisotropyMap?"#define USE_ANISOTROPYMAP":"",J.clearcoat?"#define USE_CLEARCOAT":"",J.clearcoatMap?"#define USE_CLEARCOATMAP":"",J.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",J.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",J.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",J.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",J.dispersion?"#define USE_DISPERSION":"",J.retroreflection?"#define USE_RETROREFLECTION":"",J.iridescence?"#define USE_IRIDESCENCE":"",J.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",J.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",J.specularMap?"#define USE_SPECULARMAP":"",J.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",J.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",J.roughnessMap?"#define USE_ROUGHNESSMAP":"",J.metalnessMap?"#define USE_METALNESSMAP":"",J.alphaMap?"#define USE_ALPHAMAP":"",J.alphaTest?"#define USE_ALPHATEST":"",J.alphaHash?"#define USE_ALPHAHASH":"",J.sheen?"#define USE_SHEEN":"",J.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",J.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",J.transmission?"#define USE_TRANSMISSION":"",J.transmissionMap?"#define USE_TRANSMISSIONMAP":"",J.thicknessMap?"#define USE_THICKNESSMAP":"",J.vertexTangents&&J.flatShading===!1?"#define USE_TANGENT":"",J.vertexColors||J.instancingColor?"#define USE_COLOR":"",J.vertexAlphas||J.batchingColor?"#define USE_COLOR_ALPHA":"",J.vertexUv1s?"#define USE_UV1":"",J.vertexUv2s?"#define USE_UV2":"",J.vertexUv3s?"#define USE_UV3":"",J.pointsUvs?"#define USE_POINTS_UV":"",J.gradientMap?"#define USE_GRADIENTMAP":"",J.flatShading?"#define FLAT_SHADED":"",J.doubleSided?"#define DOUBLE_SIDED":"",J.flipSided?"#define FLIP_SIDED":"",J.shadowMapEnabled?"#define USE_SHADOWMAP":"",J.shadowMapEnabled?"#define "+d:"",J.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",J.numLightProbes>0?"#define USE_LIGHT_PROBES":"",J.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",J.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",J.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",J.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",J.toneMapping!==NoToneMapping?"#define TONE_MAPPING":"",J.toneMapping!==NoToneMapping?ShaderChunk.tonemapping_pars_fragment:"",J.toneMapping!==NoToneMapping?g5("toneMapping",J.toneMapping):"",J.dithering?"#define DITHERING":"",J.opaque?"#define OPAQUE":"",ShaderChunk.colorspace_pars_fragment,u5("linearToOutputTexel",J.outputColorSpace),l5(),J.useDepthPacking?"#define DEPTH_PACKING "+J.depthPacking:"",`
`].filter(LJ).join(`
`)}U=_J(U);U=AQ(U,J);U=OQ(U,J);k=_J(k);k=AQ(k,J);k=OQ(k,J);U=FQ(U);k=FQ(k);if(J.isRawShaderMaterial!==!0){B=`#version 300 es
`;_=[E,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_;D=["#define varying in",J.glslVersion===GLSL3?"":"layout(location = 0) out highp vec4 pc_fragColor;",J.glslVersion===GLSL3?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+D}const X=B+_+U,P=B+D+k,I=HQ(Z,Z.VERTEX_SHADER,X),O=HQ(Z,Z.FRAGMENT_SHADER,P);Z.attachShader(S,I);Z.attachShader(S,O);if(J.index0AttributeName!==void 0)Z.bindAttribLocation(S,0,J.index0AttributeName);else if(J.hasPositionAttribute===!0)Z.bindAttribLocation(S,0,"position");Z.linkProgram(S);function v(o){if(z.debug.checkShaderErrors){const R=Z.getProgramInfoLog(S)||"",l=Z.getShaderInfoLog(I)||"",Bz=Z.getShaderInfoLog(O)||"",F=R.trim(),s=l.trim(),a=Bz.trim();let j=!0,Iz=!0;if(Z.getProgramParameter(S,Z.LINK_STATUS)===!1){j=!1;if(typeof z.debug.onShaderError==="function")z.debug.onShaderError(Z,S,I,O);else{const n=EQ(Z,I,"vertex"),t=EQ(Z,O,"fragment");error("WebGLProgram: Shader Error "+Z.getError()+" - VALIDATE_STATUS "+Z.getProgramParameter(S,Z.VALIDATE_STATUS)+`

Material Name: `+o.name+`
Material Type: `+o.type+`

Program Info Log: `+F+`
`+n+`
`+t)}}else if(F!=="")warn("WebGLProgram: Program Info Log:",F);else if(s===""||a==="")Iz=!1;if(Iz)o.diagnostics={runnable:j,programLog:F,vertexShader:{log:s,prefix:_},fragmentShader:{log:a,prefix:D}}}Z.deleteShader(I);Z.deleteShader(O);q=new wJ(Z,S);V=n5(Z,S)}let q;this.getUniforms=function(){if(q===void 0)v(this);return q};let V;this.getAttributes=function(){if(V===void 0)v(this);return V};let T=J.rendererExtensionParallelShaderCompile===!1;this.isReady=function(){if(T===!1)T=Z.getProgramParameter(S,x5);return T};this.destroy=function(){$.releaseStatesOfProgram(this);Z.deleteProgram(S);this.program=void 0};this.type=J.shaderType;this.name=J.shaderName;this.id=_5++;this.cacheKey=Q;this.usedTimes=1;this.program=S;this.vertexShader=I;this.fragmentShader=O;return this}let W6=0;class TQ{constructor(){this.shaderCache=new Map;this.materialCache=new Map}update(z,Q,J){const $=this._getShaderCacheForMaterial(z);if($.has(Q)===!1){$.add(Q);Q.usedTimes++}if($.has(J)===!1){$.add(J);J.usedTimes++}return this}remove(z){const Q=this.materialCache.get(z);for(const J of Q){J.usedTimes--;if(J.usedTimes===0)this.shaderCache.delete(J.code)}this.materialCache.delete(z);return this}getVertexShaderStage(z){return this._getShaderStage(z.vertexShader)}getFragmentShaderStage(z){return this._getShaderStage(z.fragmentShader)}dispose(){this.shaderCache.clear();this.materialCache.clear()}_getShaderCacheForMaterial(z){const Q=this.materialCache;let J=Q.get(z);if(J===void 0){J=new Set;Q.set(z,J)}return J}_getShaderStage(z){const Q=this.shaderCache;let J=Q.get(z);if(J===void 0){J=new fQ(z);Q.set(z,J)}return J}}class fQ{constructor(z){this.id=W6++;this.code=z;this.usedTimes=0}}function K6(z){return z===RGFormat||z===RG11_EAC_Format||z===RED_GREEN_RGTC2_Format}function q6(z,Q,J,$,Z,G){const U=new Layers,k=new TQ,d=new Set,C=[],g=new Map,h=$.logarithmicDepthBuffer,E={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function M(q){d.add(q);if(q===0)return"uv";return`uv${q}`}function S(q,V,T,o,R,l){const Bz=o.fog,F=R.geometry,s=q.isMeshStandardMaterial||q.isMeshLambertMaterial||q.isMeshPhongMaterial?o.environment:null,a=q.isMeshStandardMaterial||q.isMeshLambertMaterial&&!q.envMap||q.isMeshPhongMaterial&&!q.envMap,j=Q.get(q.envMap||s,a),Iz=E[q.type];let n=$.precision;if(q.precision!==null){n=$.getMaxPrecision(q.precision);if(n!==q.precision)warn("WebGLProgram.getParameters:",q.precision,"not supported, using",n,"instead.")}const t=F.morphAttributes.position||F.morphAttributes.normal||F.morphAttributes.color,Gz=t!==void 0?t.length:0;let Mz=0;if(F.morphAttributes.position!==void 0)Mz=1;if(F.morphAttributes.normal!==void 0)Mz=2;if(F.morphAttributes.color!==void 0)Mz=3;let c,Jz,Xz,yz;if(Iz){const Zz=ShaderLib[Iz];c=Zz.vertexShader;Jz=Zz.fragmentShader}else{c=q.vertexShader;Jz=q.fragmentShader;const Zz=k.getVertexShaderStage(q),bz=k.getFragmentShaderStage(q);k.update(q,Zz,bz);Xz=Zz.id;yz=bz.id}const wz=z.getRenderTarget(),Az=z.state.buffers.depth.getReversed(),lz=R.isInstancedMesh===!0,fz=R.isBatchedMesh===!0,Pz=!!q.map,gz=!!q.matcap,hz=!!j,cz=hz&&j.isPMREMTexture===!0,nz=!!q.aoMap,qJ=!!q.lightMap,NJ=!!q.bumpMap&&q.wireframe===!1,oz=!!q.normalMap,JJ=!!q.displacementMap,BJ=!!q.emissiveMap,GJ=!!q.metalnessMap,ZJ=!!q.roughnessMap,A=q.anisotropy>0,UJ=q.clearcoat>0,_z=q.diffuseRoughness>0,tz=q.dispersion>0,Dz=q.retroreflectivity>0,uz=q.iridescence>0,Lz=q.sheen>0,Cz=q.transmission>0,QJ=A&&!!q.anisotropyMap,N=UJ&&!!q.clearcoatMap,W=UJ&&!!q.clearcoatNormalMap,L=UJ&&!!q.clearcoatRoughnessMap,i=_z&&!!q.diffuseRoughnessMap,m=uz&&!!q.iridescenceMap,zz=uz&&!!q.iridescenceThicknessMap,Wz=Lz&&!!q.sheenColorMap,x=Lz&&!!q.sheenRoughnessMap,p=!!q.specularMap,Qz=!!q.specularColorMap,Y=!!q.specularIntensityMap,u=Cz&&!!q.transmissionMap,b=Cz&&!!q.thicknessMap,r=!!q.gradientMap,e=!!q.alphaMap,qz=q.alphaTest>0,Oz=!!q.alphaHash,Ez=!!q.extensions;let Nz=NoToneMapping;if(q.toneMapped){if(wz===null||wz.isXRRenderTarget===!0)Nz=z.toneMapping}const Fz=cz?j.isCompressedCubeTexture?j.image[0].mipmaps:j.mipmaps:null,Rz={shaderID:Iz,shaderType:q.type,shaderName:q.name,vertexShader:c,fragmentShader:Jz,defines:q.defines,customVertexShaderID:Xz,customFragmentShaderID:yz,isRawShaderMaterial:q.isRawShaderMaterial===!0,glslVersion:q.glslVersion,precision:n,batching:fz,batchingColor:fz&&R._colorsTexture!==null,instancing:lz,instancingColor:lz&&R.instanceColor!==null,instancingMorph:lz&&R.morphTexture!==null,outputColorSpace:wz===null?z.outputColorSpace:wz.isXRRenderTarget===!0?wz.texture.colorSpace:ColorManagement.workingColorSpace,alphaToCoverage:!!q.alphaToCoverage,map:Pz,matcap:gz,envMap:hz,envMapMode:hz&&j.mapping,envMapPMREM:cz,envMapMaxLod:cz?Fz.length-1:null,envMapSize:cz?Fz[0].width:null,aoMap:nz,lightMap:qJ,bumpMap:NJ,normalMap:oz,displacementMap:JJ,emissiveMap:BJ,normalMapObjectSpace:oz&&q.normalMapType===ObjectSpaceNormalMap,normalMapTangentSpace:oz&&q.normalMapType===TangentSpaceNormalMap,packedNormalMap:oz&&q.normalMapType===TangentSpaceNormalMap&&K6(q.normalMap.format),metalnessMap:GJ,roughnessMap:ZJ,anisotropy:A,anisotropyMap:QJ,clearcoat:UJ,clearcoatMap:N,clearcoatNormalMap:W,clearcoatRoughnessMap:L,diffuseRoughness:_z,diffuseRoughnessMap:i,dispersion:tz,retroreflection:Dz,iridescence:uz,iridescenceMap:m,iridescenceThicknessMap:zz,sheen:Lz,sheenColorMap:Wz,sheenRoughnessMap:x,specularMap:p,specularColorMap:Qz,specularIntensityMap:Y,transmission:Cz,transmissionMap:u,thicknessMap:b,gradientMap:r,opaque:q.transparent===!1&&q.blending===NormalBlending&&q.alphaToCoverage===!1,alphaMap:e,alphaTest:qz,alphaHash:Oz,combine:q.combine,mapUv:Pz&&M(q.map.channel),aoMapUv:nz&&M(q.aoMap.channel),lightMapUv:qJ&&M(q.lightMap.channel),bumpMapUv:NJ&&M(q.bumpMap.channel),normalMapUv:oz&&M(q.normalMap.channel),displacementMapUv:JJ&&M(q.displacementMap.channel),emissiveMapUv:BJ&&M(q.emissiveMap.channel),metalnessMapUv:GJ&&M(q.metalnessMap.channel),roughnessMapUv:ZJ&&M(q.roughnessMap.channel),anisotropyMapUv:QJ&&M(q.anisotropyMap.channel),clearcoatMapUv:N&&M(q.clearcoatMap.channel),clearcoatNormalMapUv:W&&M(q.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:L&&M(q.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:i&&M(q.diffuseRoughnessMap.channel),iridescenceMapUv:m&&M(q.iridescenceMap.channel),iridescenceThicknessMapUv:zz&&M(q.iridescenceThicknessMap.channel),sheenColorMapUv:Wz&&M(q.sheenColorMap.channel),sheenRoughnessMapUv:x&&M(q.sheenRoughnessMap.channel),specularMapUv:p&&M(q.specularMap.channel),specularColorMapUv:Qz&&M(q.specularColorMap.channel),specularIntensityMapUv:Y&&M(q.specularIntensityMap.channel),transmissionMapUv:u&&M(q.transmissionMap.channel),thicknessMapUv:b&&M(q.thicknessMap.channel),alphaMapUv:e&&M(q.alphaMap.channel),vertexTangents:!!F.attributes.tangent&&(oz||A),vertexNormals:!!F.attributes.normal,vertexColors:q.vertexColors,vertexAlphas:q.vertexColors===!0&&!!F.attributes.color&&F.attributes.color.itemSize===4,pointsUvs:R.isPoints===!0&&!!F.attributes.uv&&(Pz||e),fog:!!Bz,useFog:q.fog===!0,fogExp2:!!Bz&&Bz.isFogExp2,flatShading:q.wireframe===!1&&(q.flatShading===!0||F.attributes.normal===void 0&&oz===!1&&(q.isMeshLambertMaterial||q.isMeshPhongMaterial||q.isMeshStandardMaterial||q.isMeshPhysicalMaterial)),sizeAttenuation:q.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:Az,skinning:R.isSkinnedMesh===!0,hasPositionAttribute:F.attributes.position!==void 0,morphTargets:F.morphAttributes.position!==void 0,morphNormals:F.morphAttributes.normal!==void 0,morphColors:F.morphAttributes.color!==void 0,morphTargetsCount:Gz,morphTextureStride:Mz,numSunLights:V.sun.length,numDirLights:V.directional.length,numPointLights:V.point.length,numSpotLights:V.spot.length,numSpotLightMaps:V.spotLightMap.length,numRectAreaLights:V.rectArea.length,numHemiLights:V.hemi.length,numSunLightShadows:V.sunShadowMap.length,numDirLightShadows:V.directionalShadowMap.length,numPointLightShadows:V.pointShadowMap.length,numSpotLightShadows:V.spotShadowMap.length,numSpotLightShadowsWithMaps:V.numSpotLightShadowsWithMaps,numLightProbes:V.numLightProbes,numLightProbeGrids:l.filter((Zz)=>Zz.texture!==null).length,numClippingPlanes:G.numPlanes,numClipIntersection:G.numIntersection,dithering:q.dithering,shadowMapEnabled:z.shadowMap.enabled&&T.length>0,shadowMapType:z.shadowMap.type,toneMapping:Nz,decodeVideoTexture:Pz&&q.map.isVideoTexture===!0&&ColorManagement.getTransfer(q.map.colorSpace)===SRGBTransfer,decodeVideoTextureEmissive:BJ&&q.emissiveMap.isVideoTexture===!0&&ColorManagement.getTransfer(q.emissiveMap.colorSpace)===SRGBTransfer,premultipliedAlpha:q.premultipliedAlpha,doubleSided:q.side===DoubleSide,flipSided:q.side===BackSide,useDepthPacking:q.depthPacking>=0,depthPacking:q.depthPacking||0,index0AttributeName:q.index0AttributeName,extensionClipCullDistance:Ez&&q.extensions.clipCullDistance===!0&&J.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ez&&q.extensions.multiDraw===!0||fz)&&J.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:J.has("KHR_parallel_shader_compile"),customProgramCacheKey:q.customProgramCacheKey()};Rz.vertexUv1s=d.has(1);Rz.vertexUv2s=d.has(2);Rz.vertexUv3s=d.has(3);d.clear();return Rz}function _(q){const V=[];if(q.shaderID)V.push(q.shaderID);else{V.push(q.customVertexShaderID);V.push(q.customFragmentShaderID)}if(q.defines!==void 0)for(const T in q.defines){V.push(T);V.push(q.defines[T])}if(q.isRawShaderMaterial===!1){D(V,q);B(V,q);V.push(z.outputColorSpace)}V.push(q.customProgramCacheKey);return V.join()}function D(q,V){q.push(V.precision);q.push(V.outputColorSpace);q.push(V.envMapMode);q.push(V.envMapPMREM);q.push(V.envMapMaxLod);q.push(V.envMapSize);q.push(V.mapUv);q.push(V.alphaMapUv);q.push(V.lightMapUv);q.push(V.aoMapUv);q.push(V.bumpMapUv);q.push(V.normalMapUv);q.push(V.displacementMapUv);q.push(V.emissiveMapUv);q.push(V.metalnessMapUv);q.push(V.roughnessMapUv);q.push(V.anisotropyMapUv);q.push(V.clearcoatMapUv);q.push(V.clearcoatNormalMapUv);q.push(V.clearcoatRoughnessMapUv);q.push(V.diffuseRoughnessMapUv);q.push(V.iridescenceMapUv);q.push(V.iridescenceThicknessMapUv);q.push(V.sheenColorMapUv);q.push(V.sheenRoughnessMapUv);q.push(V.specularMapUv);q.push(V.specularColorMapUv);q.push(V.specularIntensityMapUv);q.push(V.transmissionMapUv);q.push(V.thicknessMapUv);q.push(V.combine);q.push(V.fogExp2);q.push(V.sizeAttenuation);q.push(V.morphTargetsCount);q.push(V.numSunLights);q.push(V.numDirLights);q.push(V.numPointLights);q.push(V.numSpotLights);q.push(V.numSpotLightMaps);q.push(V.numHemiLights);q.push(V.numRectAreaLights);q.push(V.numSunLightShadows);q.push(V.numDirLightShadows);q.push(V.numPointLightShadows);q.push(V.numSpotLightShadows);q.push(V.numSpotLightShadowsWithMaps);q.push(V.numLightProbes);q.push(V.numLightProbeGrids);q.push(V.shadowMapType);q.push(V.toneMapping);q.push(V.numClippingPlanes);q.push(V.numClipIntersection);q.push(V.depthPacking)}function B(q,V){U.disableAll();if(V.instancing)U.enable(0);if(V.instancingColor)U.enable(1);if(V.instancingMorph)U.enable(2);if(V.matcap)U.enable(3);if(V.envMap)U.enable(4);if(V.normalMapObjectSpace)U.enable(5);if(V.normalMapTangentSpace)U.enable(6);if(V.clearcoat)U.enable(7);if(V.iridescence)U.enable(8);if(V.alphaTest)U.enable(9);if(V.vertexColors)U.enable(10);if(V.vertexAlphas)U.enable(11);if(V.vertexUv1s)U.enable(12);if(V.vertexUv2s)U.enable(13);if(V.vertexUv3s)U.enable(14);if(V.vertexTangents)U.enable(15);if(V.anisotropy)U.enable(16);if(V.alphaHash)U.enable(17);if(V.batching)U.enable(18);if(V.dispersion)U.enable(19);if(V.retroreflection)U.enable(24);if(V.diffuseRoughness)U.enable(25);if(V.batchingColor)U.enable(20);if(V.gradientMap)U.enable(21);if(V.packedNormalMap)U.enable(22);if(V.vertexNormals)U.enable(23);q.push(U.mask);U.disableAll();if(V.fog)U.enable(0);if(V.useFog)U.enable(1);if(V.flatShading)U.enable(2);if(V.logarithmicDepthBuffer)U.enable(3);if(V.reversedDepthBuffer)U.enable(4);if(V.skinning)U.enable(5);if(V.morphTargets)U.enable(6);if(V.morphNormals)U.enable(7);if(V.morphColors)U.enable(8);if(V.premultipliedAlpha)U.enable(9);if(V.shadowMapEnabled)U.enable(10);if(V.doubleSided)U.enable(11);if(V.flipSided)U.enable(12);if(V.useDepthPacking)U.enable(13);if(V.dithering)U.enable(14);if(V.transmission)U.enable(15);if(V.sheen)U.enable(16);if(V.opaque)U.enable(17);if(V.pointsUvs)U.enable(18);if(V.decodeVideoTexture)U.enable(19);if(V.decodeVideoTextureEmissive)U.enable(20);if(V.alphaToCoverage)U.enable(21);if(V.numLightProbeGrids>0)U.enable(22);if(V.hasPositionAttribute)U.enable(23);q.push(U.mask)}function X(q){const V=E[q.type];let T;if(V){const o=ShaderLib[V];T=UniformsUtils.clone(o.uniforms)}else T=q.uniforms;return T}function P(q,V){let T=g.get(V);if(T!==void 0)++T.usedTimes;else{T=new $6(z,V,q,Z);C.push(T);g.set(V,T)}return T}function I(q){if(--q.usedTimes===0){const V=C.indexOf(q);C[V]=C[C.length-1];C.pop();g.delete(q.cacheKey);q.destroy()}}function O(q){k.remove(q)}function v(){k.dispose()}return{getParameters:S,getProgramCacheKey:_,getUniforms:X,acquireProgram:P,releaseProgram:I,releaseShaderCache:O,programs:C,dispose:v}}function B6(){let z=new WeakMap;function Q(U){return z.has(U)}function J(U){let k=z.get(U);if(k===void 0){k={};z.set(U,k)}return k}function $(U){z.delete(U)}function Z(U,k,d){z.get(U)[k]=d}function G(){z=new WeakMap}return{has:Q,get:J,remove:$,update:Z,dispose:G}}function G6(z,Q){if(z.groupOrder!==Q.groupOrder)return z.groupOrder-Q.groupOrder;else if(z.renderOrder!==Q.renderOrder)return z.renderOrder-Q.renderOrder;else if(z.material.id!==Q.material.id)return z.material.id-Q.material.id;else if(z.materialVariant!==Q.materialVariant)return z.materialVariant-Q.materialVariant;else if(z.z!==Q.z)return z.z-Q.z;else return z.id-Q.id}function LQ(z,Q){if(z.groupOrder!==Q.groupOrder)return z.groupOrder-Q.groupOrder;else if(z.renderOrder!==Q.renderOrder)return z.renderOrder-Q.renderOrder;else if(z.z!==Q.z)return Q.z-z.z;else return z.id-Q.id}function yQ(){const z=[];let Q=0;const J=[],$=[],Z=[];function G(){Q=0;J.length=0;$.length=0;Z.length=0}function U(E){let M=0;if(E.isInstancedMesh)M+=2;if(E.isSkinnedMesh)M+=1;return M}function k(E,M,S,_,D,B){let X=z[Q];if(X===void 0){X={id:E.id,object:E,geometry:M,material:S,materialVariant:U(E),groupOrder:_,renderOrder:E.renderOrder,z:D,group:B};z[Q]=X}else{X.id=E.id;X.object=E;X.geometry=M;X.material=S;X.materialVariant=U(E);X.groupOrder=_;X.renderOrder=E.renderOrder;X.z=D;X.group=B}Q++;return X}function d(E,M,S,_,D,B,X){if(X.reversedDepth===!0)D=-D;const P=k(E,M,S,_,D,B);if(S.transmission>0)$.push(P);else if(S.transparent===!0)Z.push(P);else J.push(P)}function C(E,M,S,_,D,B){const X=k(E,M,S,_,D,B);if(S.transmission>0)$.unshift(X);else if(S.transparent===!0)Z.unshift(X);else J.unshift(X)}function g(E,M){if(J.length>1)J.sort(E||G6);if($.length>1)$.sort(M||LQ);if(Z.length>1)Z.sort(M||LQ)}function h(){for(let E=Q,M=z.length;E<M;E++){const S=z[E];if(S.id===null)break;S.id=null;S.object=null;S.geometry=null;S.material=null;S.group=null}}return{opaque:J,transmissive:$,transparent:Z,init:G,push:d,unshift:C,finish:h,sort:g}}function D6(){let z=new WeakMap;function Q($,Z){const G=z.get($);let U;if(G===void 0){U=new yQ;z.set($,[U])}else if(Z>=G.length){U=new yQ;G.push(U)}else U=G[Z];return U}function J(){z=new WeakMap}return{get:Q,dispose:J}}function N6(){const z={};return{get:function(Q){if(z[Q.id]!==void 0)return z[Q.id];let J;switch(Q.type){case"SunLight":case"DirectionalLight":J={direction:new Vector3,color:new Color};break;case"SpotLight":J={position:new Vector3,direction:new Vector3,color:new Color,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":J={position:new Vector3,color:new Color,distance:0,decay:0};break;case"HemisphereLight":J={direction:new Vector3,skyColor:new Color,groundColor:new Color};break;case"RectAreaLight":J={color:new Color,position:new Vector3,halfWidth:new Vector3,halfHeight:new Vector3};break}z[Q.id]=J;return J}}}function Z6(){const z={};return{get:function(Q){if(z[Q.id]!==void 0)return z[Q.id];let J;switch(Q.type){case"SunLight":case"DirectionalLight":J={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Vector2};break;case"SpotLight":J={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Vector2};break;case"PointLight":J={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Vector2,shadowCameraNear:1,shadowCameraFar:1000};break}z[Q.id]=J;return J}}}let U6=0;function V6(z,Q){return(Q.castShadow?2:0)-(z.castShadow?2:0)+(Q.map?1:0)-(z.map?1:0)}function Y6(z){const Q=new N6,J=Z6(),$={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let C=0;C<9;C++)$.probe.push(new Vector3);const Z=new Vector3,G=new Matrix4,U=new Matrix4;function k(C){let g=0,h=0,E=0;for(let l=0;l<9;l++)$.probe[l].set(0,0,0);let M=0,S=0,_=0,D=0,B=0,X=0,P=0,I=0,O=0,v=0,q=0,V=0,T=0,o=0;C.sort(V6);for(let l=0,Bz=C.length;l<Bz;l++){const F=C[l],s=F.color,a=F.intensity,j=F.distance;let Iz=null;if(F.shadow&&F.shadow.map)if(F.shadow.map.texture.format===RGFormat)Iz=F.shadow.map.texture;else Iz=F.shadow.map.depthTexture||F.shadow.map.texture;if(F.isAmbientLight){g+=s.r*a;h+=s.g*a;E+=s.b*a}else if(F.isLightProbe){for(let n=0;n<9;n++)$.probe[n].addScaledVector(F.sh.coefficients[n],a);o++}else if(F.isSunLight){const n=Q.get(F);n.color.copy(F.color).multiplyScalar(F.intensity);if(F.castShadow){const t=F.shadow,Gz=J.get(F);Gz.shadowIntensity=t.intensity;Gz.shadowBias=t.bias;Gz.shadowNormalBias=t.normalBias;Gz.shadowRadius=t.radius;Gz.shadowMapSize.copy(t.mapSize).multiply(t.getFrameExtents());$.sunShadow[S]=Gz;$.sunShadowMap[S]=Iz;const Mz=t.getViewportCount();for(let c=0;c<Mz;c++){$.sunShadowMatrix[_+c]=t.getMatrix(c);$.sunShadowCascade[_+c]=t._cascadeData[c]}_+=Mz;S++}$.sun[M]=n;M++}else if(F.isDirectionalLight){const n=Q.get(F);n.color.copy(F.color).multiplyScalar(F.intensity);if(F.castShadow){const t=F.shadow,Gz=J.get(F);Gz.shadowIntensity=t.intensity;Gz.shadowBias=t.bias;Gz.shadowNormalBias=t.normalBias;Gz.shadowRadius=t.radius;Gz.shadowMapSize=t.mapSize;$.directionalShadow[D]=Gz;$.directionalShadowMap[D]=Iz;$.directionalShadowMatrix[D]=F.shadow.matrix;O++}$.directional[D]=n;D++}else if(F.isSpotLight){const n=Q.get(F);n.position.setFromMatrixPosition(F.matrixWorld);n.color.copy(s).multiplyScalar(a);n.distance=j;n.coneCos=Math.cos(F.angle);n.penumbraCos=Math.cos(F.angle*(1-F.penumbra));n.decay=F.decay;$.spot[X]=n;const t=F.shadow;if(F.map){$.spotLightMap[V]=F.map;V++;t.updateMatrices(F);if(F.castShadow)T++}$.spotLightMatrix[X]=t.matrix;if(F.castShadow){const Gz=J.get(F);Gz.shadowIntensity=t.intensity;Gz.shadowBias=t.bias;Gz.shadowNormalBias=t.normalBias;Gz.shadowRadius=t.radius;Gz.shadowMapSize=t.mapSize;$.spotShadow[X]=Gz;$.spotShadowMap[X]=Iz;q++}X++}else if(F.isRectAreaLight){const n=Q.get(F);n.color.copy(s).multiplyScalar(a);n.halfWidth.set(F.width*0.5,0,0);n.halfHeight.set(0,F.height*0.5,0);$.rectArea[P]=n;P++}else if(F.isPointLight){const n=Q.get(F);n.color.copy(F.color).multiplyScalar(F.intensity);n.distance=F.distance;n.decay=F.decay;if(F.castShadow){const t=F.shadow,Gz=J.get(F);Gz.shadowIntensity=t.intensity;Gz.shadowBias=t.bias;Gz.shadowNormalBias=t.normalBias;Gz.shadowRadius=t.radius;Gz.shadowMapSize=t.mapSize;Gz.shadowCameraNear=t.camera.near;Gz.shadowCameraFar=t.camera.far;$.pointShadow[B]=Gz;$.pointShadowMap[B]=Iz;$.pointShadowMatrix[B]=F.shadow.matrix;v++}$.point[B]=n;B++}else if(F.isHemisphereLight){const n=Q.get(F);n.skyColor.copy(F.color).multiplyScalar(a);n.groundColor.copy(F.groundColor).multiplyScalar(a);$.hemi[I]=n;I++}}if(P>0)if(z.has("OES_texture_float_linear")===!0){$.rectAreaLTC1=UniformsLib.LTC_FLOAT_1;$.rectAreaLTC2=UniformsLib.LTC_FLOAT_2}else{$.rectAreaLTC1=UniformsLib.LTC_HALF_1;$.rectAreaLTC2=UniformsLib.LTC_HALF_2}$.ambient[0]=g;$.ambient[1]=h;$.ambient[2]=E;const R=$.hash;if(R.sunLength!==M||R.directionalLength!==D||R.pointLength!==B||R.spotLength!==X||R.rectAreaLength!==P||R.hemiLength!==I||R.numSunShadows!==S||R.numDirectionalShadows!==O||R.numPointShadows!==v||R.numSpotShadows!==q||R.numSpotMaps!==V||R.numLightProbes!==o){$.sun.length=M;$.directional.length=D;$.spot.length=X;$.rectArea.length=P;$.point.length=B;$.hemi.length=I;$.sunShadow.length=S;$.sunShadowMap.length=S;$.sunShadowMatrix.length=_;$.sunShadowCascade.length=_;$.directionalShadow.length=O;$.directionalShadowMap.length=O;$.directionalShadowMatrix.length=O;$.pointShadow.length=v;$.pointShadowMap.length=v;$.pointShadowMatrix.length=v;$.spotShadow.length=q;$.spotShadowMap.length=q;$.spotLightMatrix.length=q+V-T;$.spotLightMap.length=V;$.numSpotLightShadowsWithMaps=T;$.numLightProbes=o;R.sunLength=M;R.directionalLength=D;R.pointLength=B;R.spotLength=X;R.rectAreaLength=P;R.hemiLength=I;R.numSunShadows=S;R.numDirectionalShadows=O;R.numPointShadows=v;R.numSpotShadows=q;R.numSpotMaps=V;R.numLightProbes=o;$.version=U6++}}function d(C,g){let h=0,E=0,M=0,S=0,_=0,D=0;const B=g.matrixWorldInverse;for(let X=0,P=C.length;X<P;X++){const I=C[X];if(I.isSunLight){const O=$.sun[h];O.direction.setFromMatrixPosition(I.matrixWorld);O.direction.transformDirection(B);h++}else if(I.isDirectionalLight){const O=$.directional[E];O.direction.setFromMatrixPosition(I.matrixWorld);Z.setFromMatrixPosition(I.target.matrixWorld);O.direction.sub(Z);O.direction.transformDirection(B);E++}else if(I.isSpotLight){const O=$.spot[S];O.position.setFromMatrixPosition(I.matrixWorld);O.position.applyMatrix4(B);O.direction.setFromMatrixPosition(I.matrixWorld);Z.setFromMatrixPosition(I.target.matrixWorld);O.direction.sub(Z);O.direction.transformDirection(B);S++}else if(I.isRectAreaLight){const O=$.rectArea[_];O.position.setFromMatrixPosition(I.matrixWorld);O.position.applyMatrix4(B);U.identity();G.copy(I.matrixWorld);G.premultiply(B);U.extractRotation(G);O.halfWidth.set(I.width*0.5,0,0);O.halfHeight.set(0,I.height*0.5,0);O.halfWidth.applyMatrix4(U);O.halfHeight.applyMatrix4(U);_++}else if(I.isPointLight){const O=$.point[M];O.position.setFromMatrixPosition(I.matrixWorld);O.position.applyMatrix4(B);M++}else if(I.isHemisphereLight){const O=$.hemi[D];O.direction.setFromMatrixPosition(I.matrixWorld);O.direction.transformDirection(B);D++}}}return{setup:k,setupView:d,state:$}}function wQ(z){const Q=new Y6(z),J=[],$=[],Z=[];function G(h){g.camera=h;J.length=0;$.length=0;Z.length=0}function U(h){if(h.isLightProbeGrid)Z.push(h);else J.push(h)}function k(h){$.push(h)}function d(){Q.setup(J);Z.sort((h,E)=>h.priority-E.priority||h.id-E.id)}function C(h){Q.setupView(J,h)}const g={lightsArray:J,shadowsArray:$,lightProbeGridArray:Z,camera:null,lights:Q,transmissionRenderTarget:{},textureUnits:0};return{init:G,state:g,setupLights:d,setupLightsView:C,pushLight:U,pushShadow:k}}function k6(z){let Q=new WeakMap;function J(Z,G=0){const U=Q.get(Z);let k;if(U===void 0){k=new wQ(z);Q.set(Z,[k])}else if(G>=U.length){k=new wQ(z);U.push(k)}else k=U[G];return k}function $(){Q=new WeakMap}return{get:J,dispose:$}}const I6=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,H6=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,X6=[new Vector3(1,0,0),new Vector3(-1,0,0),new Vector3(0,1,0),new Vector3(0,-1,0),new Vector3(0,0,1),new Vector3(0,0,-1)],E6=[new Vector3(0,-1,0),new Vector3(0,-1,0),new Vector3(0,0,1),new Vector3(0,0,-1),new Vector3(0,-1,0),new Vector3(0,-1,0)],CQ=new Matrix4,yJ=new Vector3,bJ=new Vector3;function A6(z,Q,J){let $=new Frustum;const Z=new Vector2,G=new Vector2,U=new Vector4,k=new MeshDepthMaterial,d=new MeshDistanceMaterial,C={},g=J.maxTextureSize,h={[FrontSide]:BackSide,[BackSide]:FrontSide,[DoubleSide]:DoubleSide},E=new ShaderMaterial({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Vector2},radius:{value:4}},vertexShader:I6,fragmentShader:H6}),M=E.clone();M.defines.HORIZONTAL_PASS=1;const S=new BufferGeometry;S.setAttribute("position",new BufferAttribute(new Float32Array([-1,-1,0.5,3,-1,0.5,-1,3,0.5]),3));const _=new Mesh(S,E),D=this;this.enabled=!1;this.autoUpdate=!0;this.needsUpdate=!1;this.type=PCFShadowMap;let B=this.type;this.render=function(v,q,V){if(D.enabled===!1)return;if(D.autoUpdate===!1&&D.needsUpdate===!1)return;if(v.length===0)return;if(this.type===PCFSoftShadowMap){warn("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.");this.type=PCFShadowMap}const T=z.getRenderTarget(),o=z.getActiveCubeFace(),R=z.getActiveMipmapLevel(),l=z.state;l.setBlending(NoBlending);if(l.buffers.depth.getReversed()===!0)l.buffers.color.setClear(0,0,0,0);else l.buffers.color.setClear(1,1,1,1);l.buffers.depth.setTest(!0);l.setScissorTest(!1);const Bz=B!==this.type;if(Bz)q.traverse(function(F){if(F.material)if(Array.isArray(F.material))F.material.forEach((s)=>s.needsUpdate=!0);else F.material.needsUpdate=!0});for(let F=0,s=v.length;F<s;F++){const a=v[F],j=a.shadow;if(j===void 0){warn("WebGLShadowMap:",a,"has no shadow.");continue}if(j.autoUpdate===!1&&j.needsUpdate===!1)continue;Z.copy(j.mapSize);const Iz=j.getFrameExtents();Z.multiply(Iz);G.copy(j.mapSize);if(Z.x>g||Z.y>g){if(Z.x>g){G.x=Math.floor(g/Iz.x);Z.x=G.x*Iz.x;j.mapSize.x=G.x}if(Z.y>g){G.y=Math.floor(g/Iz.y);Z.y=G.y*Iz.y;j.mapSize.y=G.y}}const n=z.state.buffers.depth.getReversed();j.camera._reversedDepth=n;if(j.map===null||Bz===!0){if(j.map!==null){if(j.map.depthTexture!==null){j.map.depthTexture.dispose();j.map.depthTexture=null}j.map.dispose()}if(this.type===VSMShadowMap){if(a.isPointLight){warn("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}j.map=new WebGLRenderTarget(Z.x,Z.y,{format:RGFormat,type:HalfFloatType,minFilter:LinearFilter,magFilter:LinearFilter,generateMipmaps:!1});j.map.texture.name=a.name+".shadowMap";j.map.depthTexture=new DepthTexture(Z.x,Z.y,FloatType);j.map.depthTexture.name=a.name+".shadowMapDepth";j.map.depthTexture.format=DepthFormat;j.map.depthTexture.compareFunction=null;j.map.depthTexture.minFilter=NearestFilter;j.map.depthTexture.magFilter=NearestFilter}else{if(a.isPointLight){j.map=new WebGLCubeRenderTarget(Z.x);j.map.depthTexture=new CubeDepthTexture(Z.x,UnsignedIntType)}else{j.map=new WebGLRenderTarget(Z.x,Z.y);j.map.depthTexture=new DepthTexture(Z.x,Z.y,UnsignedIntType)}j.map.depthTexture.name=a.name+".shadowMap";j.map.depthTexture.format=DepthFormat;if(this.type===PCFShadowMap){j.map.depthTexture.compareFunction=n?GreaterEqualCompare:LessEqualCompare;j.map.depthTexture.minFilter=LinearFilter;j.map.depthTexture.magFilter=LinearFilter}else{j.map.depthTexture.compareFunction=null;j.map.depthTexture.minFilter=NearestFilter;j.map.depthTexture.magFilter=NearestFilter}}j.camera.updateProjectionMatrix()}if(j.map.isWebGLCubeRenderTarget!==!0&&(j.map.width!==Z.x||j.map.height!==Z.y))j.map.setSize(Z.x,Z.y);const t=j.map.isWebGLCubeRenderTarget?6:j.getViewportCount();if(a.isPointLight!==!0)j.updateMatrices(a,V);const Gz=(j.camera.layers.mask&4294967294)!==0?j.camera.layers:V.layers;for(let Mz=0;Mz<t;Mz++){const c=j.getCamera(Mz);if(a.isPointLight){const{camera:Jz,matrix:Xz}=j,yz=a.distance||Jz.far;if(yz!==Jz.far){Jz.far=yz;Jz.updateProjectionMatrix()}yJ.setFromMatrixPosition(a.matrixWorld);Jz.position.copy(yJ);bJ.copy(Jz.position);bJ.add(X6[Mz]);Jz.up.copy(E6[Mz]);Jz.lookAt(bJ);Jz.updateMatrixWorld();Xz.makeTranslation(-yJ.x,-yJ.y,-yJ.z);CQ.multiplyMatrices(Jz.projectionMatrix,Jz.matrixWorldInverse);j._frustum.setFromProjectionMatrix(CQ,Jz.coordinateSystem,Jz.reversedDepth)}if(j.map.isWebGLCubeRenderTarget){z.setRenderTarget(j.map,Mz);z.clear()}else{if(Mz===0){z.setRenderTarget(j.map);z.clear()}const Jz=j.getViewport(Mz);U.set(G.x*Jz.x,G.y*Jz.y,G.x*Jz.z,G.y*Jz.w);l.viewport(U)}$=j.getFrustum(Mz);I(q,V,c,a,Gz,this.type)}if(j.isPointLightShadow!==!0&&this.type===VSMShadowMap)X(j,V);j.needsUpdate=!1}B=this.type;D.needsUpdate=!1;z.setRenderTarget(T,o,R)};function X(v,q){const V=Q.update(_);if(E.defines.VSM_SAMPLES!==v.blurSamples){E.defines.VSM_SAMPLES=v.blurSamples;M.defines.VSM_SAMPLES=v.blurSamples;E.needsUpdate=!0;M.needsUpdate=!0}if(v.mapPass===null)v.mapPass=new WebGLRenderTarget(Z.x,Z.y,{format:RGFormat,type:HalfFloatType});else if(v.mapPass.width!==v.map.width||v.mapPass.height!==v.map.height)v.mapPass.setSize(v.map.width,v.map.height);E.uniforms.shadow_pass.value=v.map.depthTexture;E.uniforms.resolution.value.set(v.map.width,v.map.height);E.uniforms.radius.value=v.radius;z.setRenderTarget(v.mapPass);z.clear();z.renderBufferDirect(q,null,V,E,_,null);M.uniforms.shadow_pass.value=v.mapPass.texture;M.uniforms.resolution.value.set(v.map.width,v.map.height);M.uniforms.radius.value=v.radius;z.setRenderTarget(v.map);z.clear();z.renderBufferDirect(q,null,V,M,_,null)}function P(v,q,V,T){let o=null;const R=V.isPointLight===!0?v.customDistanceMaterial:v.customDepthMaterial;if(R!==void 0)o=R;else{o=V.isPointLight===!0?d:k;if(z.localClippingEnabled&&q.clipShadows===!0&&Array.isArray(q.clippingPlanes)&&q.clippingPlanes.length!==0||q.displacementMap&&q.displacementScale!==0||q.alphaMap&&q.alphaTest>0||q.map&&q.alphaTest>0||q.alphaToCoverage===!0){const l=o.uuid,Bz=q.uuid;let F=C[l];if(F===void 0){F={};C[l]=F}let s=F[Bz];if(s===void 0){s=o.clone();F[Bz]=s;q.addEventListener("dispose",O)}o=s}}o.visible=q.visible;o.wireframe=q.wireframe;if(T===VSMShadowMap)o.side=q.shadowSide!==null?q.shadowSide:q.side;else o.side=q.shadowSide!==null?q.shadowSide:h[q.side];o.alphaMap=q.alphaMap;o.alphaTest=q.alphaToCoverage===!0?0.5:q.alphaTest;o.map=q.map;o.clipShadows=q.clipShadows;o.clippingPlanes=q.clippingPlanes;o.clipIntersection=q.clipIntersection;o.displacementMap=q.displacementMap;o.displacementScale=q.displacementScale;o.displacementBias=q.displacementBias;o.wireframeLinewidth=q.wireframeLinewidth;o.linewidth=q.linewidth;if(V.isPointLight===!0&&o.isMeshDistanceMaterial===!0){const l=z.properties.get(o);l.light=V}return o}function I(v,q,V,T,o,R){if(v.visible===!1)return;if(v.layers.test(o)&&(v.isMesh||v.isLine||v.isPoints)){if((v.castShadow||v.receiveShadow&&R===VSMShadowMap)&&(!v.frustumCulled||v.intersectsFrustum($))){v.modelViewMatrix.multiplyMatrices(V.matrixWorldInverse,v.matrixWorld);const F=Q.update(v),s=v.material;if(Array.isArray(s)){const a=F.groups;for(let j=0,Iz=a.length;j<Iz;j++){const n=a[j],t=s[n.materialIndex];if(t&&t.visible){const Gz=P(v,t,T,R);v.onBeforeShadow(z,v,q,V,F,Gz,n);z.renderBufferDirect(V,null,F,Gz,v,n);v.onAfterShadow(z,v,q,V,F,Gz,n)}}}else if(s.visible){const a=P(v,s,T,R);v.onBeforeShadow(z,v,q,V,F,a,null);z.renderBufferDirect(V,null,F,a,v,null);v.onAfterShadow(z,v,q,V,F,a,null)}}}const Bz=v.children;for(let F=0,s=Bz.length;F<s;F++)I(Bz[F],q,V,T,o,R)}function O(v){v.target.removeEventListener("dispose",O);for(const V in C){const T=C[V],o=v.target.uuid;if(o in T){T[o].dispose();delete T[o]}}}}function O6(z,Q){function J(){let Y=!1;const u=new Vector4;let b=null;const r=new Vector4(0,0,0,0);return{setMask:function(e){if(b!==e&&!Y){z.colorMask(e,e,e,e);b=e}},setLocked:function(e){Y=e},setClear:function(e,qz,Oz,Ez,Nz){if(Nz===!0){e*=Ez;qz*=Ez;Oz*=Ez}u.set(e,qz,Oz,Ez);if(r.equals(u)===!1){z.clearColor(e,qz,Oz,Ez);r.copy(u)}},reset:function(){Y=!1;b=null;r.set(-1,0,0,0)}}}function $(){let Y=!1,u=!1,b=null,r=null,e=null;return{setReversed:function(qz){if(u!==qz){const Oz=Q.get("EXT_clip_control");if(qz)Oz.clipControlEXT(Oz.LOWER_LEFT_EXT,Oz.ZERO_TO_ONE_EXT);else Oz.clipControlEXT(Oz.LOWER_LEFT_EXT,Oz.NEGATIVE_ONE_TO_ONE_EXT);u=qz;const Ez=e;e=null;this.setClear(Ez)}},getReversed:function(){return u},setTest:function(qz){if(qz)Az(z.DEPTH_TEST);else lz(z.DEPTH_TEST)},setMask:function(qz){if(b!==qz&&!Y){z.depthMask(qz);b=qz}},setFunc:function(qz){if(u)qz=gQ[qz];if(r!==qz){switch(qz){case NeverDepth:z.depthFunc(z.NEVER);break;case AlwaysDepth:z.depthFunc(z.ALWAYS);break;case LessDepth:z.depthFunc(z.LESS);break;case LessEqualDepth:z.depthFunc(z.LEQUAL);break;case EqualDepth:z.depthFunc(z.EQUAL);break;case GreaterEqualDepth:z.depthFunc(z.GEQUAL);break;case GreaterDepth:z.depthFunc(z.GREATER);break;case NotEqualDepth:z.depthFunc(z.NOTEQUAL);break;default:z.depthFunc(z.LEQUAL)}r=qz}},setLocked:function(qz){Y=qz},setClear:function(qz){if(e!==qz){e=qz;if(u)qz=1-qz;z.clearDepth(qz)}},reset:function(){Y=!1;b=null;r=null;e=null;u=!1}}}function Z(){let Y=!1,u=null,b=null,r=null,e=null,qz=null,Oz=null,Ez=null,Nz=null;return{setTest:function(Fz){if(!Y)if(Fz)Az(z.STENCIL_TEST);else lz(z.STENCIL_TEST)},setMask:function(Fz){if(u!==Fz&&!Y){z.stencilMask(Fz);u=Fz}},setFunc:function(Fz,Rz,Zz){if(b!==Fz||r!==Rz||e!==Zz){z.stencilFunc(Fz,Rz,Zz);b=Fz;r=Rz;e=Zz}},setOp:function(Fz,Rz,Zz){if(qz!==Fz||Oz!==Rz||Ez!==Zz){z.stencilOp(Fz,Rz,Zz);qz=Fz;Oz=Rz;Ez=Zz}},setLocked:function(Fz){Y=Fz},setClear:function(Fz){if(Nz!==Fz){z.clearStencil(Fz);Nz=Fz}},reset:function(){Y=!1;u=null;b=null;r=null;e=null;qz=null;Oz=null;Ez=null;Nz=null}}}const G=new J,U=new $,k=new Z;let d={};const C=new WeakMap;let g={},h={},E={},M=new WeakMap,S=[],_=null,D=!1,B=null,X=null,P=null,I=null,O=null,v=null,q=null,V=new Color(0,0,0),T=0,o=!1,R=null,l=null,Bz=null,F=null,s=null;const a=z.getParameter(z.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let j=!1,Iz=0;const n=z.getParameter(z.VERSION);if(n.indexOf("WebGL")!==-1){Iz=parseFloat(/^WebGL (\d)/.exec(n)[1]);j=Iz>=1}else if(n.indexOf("OpenGL ES")!==-1){Iz=parseFloat(/^OpenGL ES (\d)/.exec(n)[1]);j=Iz>=2}let t=null,Gz={};const Mz=z.getParameter(z.SCISSOR_BOX),c=z.getParameter(z.VIEWPORT),Jz=new Vector4().fromArray(Mz),Xz=new Vector4().fromArray(c);function yz(Y,u,b,r){const e=new Uint8Array(4),qz=z.createTexture();z.bindTexture(Y,qz);z.texParameteri(Y,z.TEXTURE_MIN_FILTER,z.NEAREST);z.texParameteri(Y,z.TEXTURE_MAG_FILTER,z.NEAREST);for(let Oz=0;Oz<b;Oz++)if(Y===z.TEXTURE_3D||Y===z.TEXTURE_2D_ARRAY)z.texImage3D(u,0,z.RGBA,1,1,r,0,z.RGBA,z.UNSIGNED_BYTE,e);else z.texImage2D(u+Oz,0,z.RGBA,1,1,0,z.RGBA,z.UNSIGNED_BYTE,e);return qz}const wz={};wz[z.TEXTURE_2D]=yz(z.TEXTURE_2D,z.TEXTURE_2D,1);wz[z.TEXTURE_CUBE_MAP]=yz(z.TEXTURE_CUBE_MAP,z.TEXTURE_CUBE_MAP_POSITIVE_X,6);wz[z.TEXTURE_2D_ARRAY]=yz(z.TEXTURE_2D_ARRAY,z.TEXTURE_2D_ARRAY,1,1);wz[z.TEXTURE_3D]=yz(z.TEXTURE_3D,z.TEXTURE_3D,1,1);G.setClear(0,0,0,1);U.setClear(1);k.setClear(0);Az(z.DEPTH_TEST);U.setFunc(LessEqualDepth);NJ(!1);oz(CullFaceBack);Az(z.CULL_FACE);nz(NoBlending);function Az(Y){if(g[Y]!==!0){z.enable(Y);g[Y]=!0}}function lz(Y){if(g[Y]!==!1){z.disable(Y);g[Y]=!1}}function fz(Y,u){if(E[Y]!==u){z.bindFramebuffer(Y,u);E[Y]=u;if(Y===z.DRAW_FRAMEBUFFER)E[z.FRAMEBUFFER]=u;if(Y===z.FRAMEBUFFER)E[z.DRAW_FRAMEBUFFER]=u;return!0}return!1}function Pz(Y,u){let b=S,r=!1;if(Y){b=M.get(u);if(b===void 0){b=[];M.set(u,b)}const e=Y.textures;if(b.length!==e.length||b[0]!==z.COLOR_ATTACHMENT0){for(let qz=0,Oz=e.length;qz<Oz;qz++)b[qz]=z.COLOR_ATTACHMENT0+qz;b.length=e.length;r=!0}}else if(b[0]!==z.BACK){b[0]=z.BACK;r=!0}if(r)z.drawBuffers(b)}function gz(Y){if(_!==Y){z.useProgram(Y);_=Y;return!0}return!1}const hz={[AddEquation]:z.FUNC_ADD,[SubtractEquation]:z.FUNC_SUBTRACT,[ReverseSubtractEquation]:z.FUNC_REVERSE_SUBTRACT};hz[MinEquation]=z.MIN;hz[MaxEquation]=z.MAX;const cz={[ZeroFactor]:z.ZERO,[OneFactor]:z.ONE,[SrcColorFactor]:z.SRC_COLOR,[SrcAlphaFactor]:z.SRC_ALPHA,[SrcAlphaSaturateFactor]:z.SRC_ALPHA_SATURATE,[DstColorFactor]:z.DST_COLOR,[DstAlphaFactor]:z.DST_ALPHA,[OneMinusSrcColorFactor]:z.ONE_MINUS_SRC_COLOR,[OneMinusSrcAlphaFactor]:z.ONE_MINUS_SRC_ALPHA,[OneMinusDstColorFactor]:z.ONE_MINUS_DST_COLOR,[OneMinusDstAlphaFactor]:z.ONE_MINUS_DST_ALPHA,[ConstantColorFactor]:z.CONSTANT_COLOR,[OneMinusConstantColorFactor]:z.ONE_MINUS_CONSTANT_COLOR,[ConstantAlphaFactor]:z.CONSTANT_ALPHA,[OneMinusConstantAlphaFactor]:z.ONE_MINUS_CONSTANT_ALPHA};function nz(Y,u,b,r,e,qz,Oz,Ez,Nz,Fz){if(Y===NoBlending){if(D===!0){lz(z.BLEND);D=!1}return}if(D===!1){Az(z.BLEND);D=!0}if(Y!==CustomBlending){if(Y!==B||Fz!==o){if(X!==AddEquation||O!==AddEquation){z.blendEquation(z.FUNC_ADD);X=AddEquation;O=AddEquation}if(Fz)switch(Y){case NormalBlending:z.blendFuncSeparate(z.ONE,z.ONE_MINUS_SRC_ALPHA,z.ONE,z.ONE_MINUS_SRC_ALPHA);break;case AdditiveBlending:z.blendFunc(z.ONE,z.ONE);break;case SubtractiveBlending:z.blendFuncSeparate(z.ZERO,z.ONE_MINUS_SRC_COLOR,z.ZERO,z.ONE);break;case MultiplyBlending:z.blendFuncSeparate(z.DST_COLOR,z.ONE_MINUS_SRC_ALPHA,z.ZERO,z.ONE);break;default:error("WebGLState: Invalid blending: ",Y);break}else switch(Y){case NormalBlending:z.blendFuncSeparate(z.SRC_ALPHA,z.ONE_MINUS_SRC_ALPHA,z.ONE,z.ONE_MINUS_SRC_ALPHA);break;case AdditiveBlending:z.blendFuncSeparate(z.SRC_ALPHA,z.ONE,z.ONE,z.ONE);break;case SubtractiveBlending:error("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case MultiplyBlending:error("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:error("WebGLState: Invalid blending: ",Y);break}P=null;I=null;v=null;q=null;V.set(0,0,0);T=0;B=Y;o=Fz}return}e=e||u;qz=qz||b;Oz=Oz||r;if(u!==X||e!==O){z.blendEquationSeparate(hz[u],hz[e]);X=u;O=e}if(b!==P||r!==I||qz!==v||Oz!==q){z.blendFuncSeparate(cz[b],cz[r],cz[qz],cz[Oz]);P=b;I=r;v=qz;q=Oz}if(Ez.equals(V)===!1||Nz!==T){z.blendColor(Ez.r,Ez.g,Ez.b,Nz);V.copy(Ez);T=Nz}B=Y;o=!1}function qJ(Y,u){Y.side===DoubleSide?lz(z.CULL_FACE):Az(z.CULL_FACE);let b=Y.side===BackSide;if(u)b=!b;NJ(b);Y.blending===NormalBlending&&Y.transparent===!1?nz(NoBlending):nz(Y.blending,Y.blendEquation,Y.blendSrc,Y.blendDst,Y.blendEquationAlpha,Y.blendSrcAlpha,Y.blendDstAlpha,Y.blendColor,Y.blendAlpha,Y.premultipliedAlpha);U.setFunc(Y.depthFunc);U.setTest(Y.depthTest);U.setMask(Y.depthWrite);G.setMask(Y.colorWrite);const r=Y.stencilWrite;k.setTest(r);if(r){k.setMask(Y.stencilWriteMask);k.setFunc(Y.stencilFunc,Y.stencilRef,Y.stencilFuncMask);k.setOp(Y.stencilFail,Y.stencilZFail,Y.stencilZPass)}BJ(Y.polygonOffset,Y.polygonOffsetFactor,Y.polygonOffsetUnits);Y.alphaToCoverage===!0?Az(z.SAMPLE_ALPHA_TO_COVERAGE):lz(z.SAMPLE_ALPHA_TO_COVERAGE)}function NJ(Y){if(R!==Y){if(Y)z.frontFace(z.CW);else z.frontFace(z.CCW);R=Y}}function oz(Y){if(Y!==CullFaceNone){Az(z.CULL_FACE);if(Y!==l)if(Y===CullFaceBack)z.cullFace(z.BACK);else if(Y===CullFaceFront)z.cullFace(z.FRONT);else z.cullFace(z.FRONT_AND_BACK)}else lz(z.CULL_FACE);l=Y}function JJ(Y){if(Y!==Bz){if(j)z.lineWidth(Y);Bz=Y}}function BJ(Y,u,b){if(Y){Az(z.POLYGON_OFFSET_FILL);if(F!==u||s!==b){F=u;s=b;if(U.getReversed()){u=-u;b=-b}z.polygonOffset(u,b)}}else lz(z.POLYGON_OFFSET_FILL)}function GJ(Y){if(Y)Az(z.SCISSOR_TEST);else lz(z.SCISSOR_TEST)}function ZJ(Y){if(Y===void 0)Y=z.TEXTURE0+a-1;if(t!==Y){z.activeTexture(Y);t=Y}}function A(Y,u,b){if(b===void 0)if(t===null)b=z.TEXTURE0+a-1;else b=t;let r=Gz[b];if(r===void 0){r={type:void 0,texture:void 0};Gz[b]=r}if(r.type!==Y||r.texture!==u){if(t!==b){z.activeTexture(b);t=b}z.bindTexture(Y,u||wz[Y]);r.type=Y;r.texture=u}}function UJ(){const Y=Gz[t];if(Y!==void 0&&Y.type!==void 0){z.bindTexture(Y.type,null);Y.type=void 0;Y.texture=void 0}}function _z(){try{z.compressedTexImage2D(...arguments)}catch(Y){error("WebGLState:",Y)}}function tz(){try{z.compressedTexImage3D(...arguments)}catch(Y){error("WebGLState:",Y)}}function Dz(){try{z.texSubImage2D(...arguments)}catch(Y){error("WebGLState:",Y)}}function uz(){try{z.texSubImage3D(...arguments)}catch(Y){error("WebGLState:",Y)}}function Lz(){try{z.compressedTexSubImage2D(...arguments)}catch(Y){error("WebGLState:",Y)}}function Cz(){try{z.compressedTexSubImage3D(...arguments)}catch(Y){error("WebGLState:",Y)}}function QJ(){try{z.texStorage2D(...arguments)}catch(Y){error("WebGLState:",Y)}}function N(){try{z.texStorage3D(...arguments)}catch(Y){error("WebGLState:",Y)}}function W(){try{z.texImage2D(...arguments)}catch(Y){error("WebGLState:",Y)}}function L(){try{z.texImage3D(...arguments)}catch(Y){error("WebGLState:",Y)}}function i(Y){if(h[Y]!==void 0)return h[Y];else return z.getParameter(Y)}function m(Y,u){if(h[Y]!==u){z.pixelStorei(Y,u);h[Y]=u}}function zz(Y){if(Jz.equals(Y)===!1){z.scissor(Y.x,Y.y,Y.z,Y.w);Jz.copy(Y)}}function Wz(Y){if(Xz.equals(Y)===!1){z.viewport(Y.x,Y.y,Y.z,Y.w);Xz.copy(Y)}}function x(Y,u){let b=C.get(u);if(b===void 0){b=new WeakMap;C.set(u,b)}let r=b.get(Y);if(r===void 0){r=z.getUniformBlockIndex(u,Y.name);z.uniformBlockBinding(u,r,r);b.set(Y,r)}}function p(Y,u,b){const e=C.get(u).get(Y);if(d[e]!==b){z.bindBufferBase(z.UNIFORM_BUFFER,e,b);d[e]=b}}function Qz(){z.disable(z.BLEND);z.disable(z.CULL_FACE);z.disable(z.DEPTH_TEST);z.disable(z.POLYGON_OFFSET_FILL);z.disable(z.SCISSOR_TEST);z.disable(z.STENCIL_TEST);z.disable(z.SAMPLE_ALPHA_TO_COVERAGE);z.blendEquation(z.FUNC_ADD);z.blendFunc(z.ONE,z.ZERO);z.blendFuncSeparate(z.ONE,z.ZERO,z.ONE,z.ZERO);z.blendColor(0,0,0,0);z.colorMask(!0,!0,!0,!0);z.clearColor(0,0,0,0);z.depthMask(!0);z.depthFunc(z.LESS);U.setReversed(!1);z.clearDepth(1);z.stencilMask(4294967295);z.stencilFunc(z.ALWAYS,0,4294967295);z.stencilOp(z.KEEP,z.KEEP,z.KEEP);z.clearStencil(0);z.cullFace(z.BACK);z.frontFace(z.CCW);z.polygonOffset(0,0);z.activeTexture(z.TEXTURE0);z.bindFramebuffer(z.FRAMEBUFFER,null);z.bindFramebuffer(z.DRAW_FRAMEBUFFER,null);z.bindFramebuffer(z.READ_FRAMEBUFFER,null);z.useProgram(null);z.lineWidth(1);z.scissor(0,0,z.canvas.width,z.canvas.height);z.viewport(0,0,z.canvas.width,z.canvas.height);z.pixelStorei(z.PACK_ALIGNMENT,4);z.pixelStorei(z.UNPACK_ALIGNMENT,4);z.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,!1);z.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1);z.pixelStorei(z.UNPACK_COLORSPACE_CONVERSION_WEBGL,z.BROWSER_DEFAULT_WEBGL);z.pixelStorei(z.PACK_ROW_LENGTH,0);z.pixelStorei(z.PACK_SKIP_PIXELS,0);z.pixelStorei(z.PACK_SKIP_ROWS,0);z.pixelStorei(z.UNPACK_ROW_LENGTH,0);z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,0);z.pixelStorei(z.UNPACK_SKIP_PIXELS,0);z.pixelStorei(z.UNPACK_SKIP_ROWS,0);z.pixelStorei(z.UNPACK_SKIP_IMAGES,0);g={};h={};t=null;Gz={};E={};d={};M=new WeakMap;S=[];_=null;D=!1;B=null;X=null;P=null;I=null;O=null;v=null;q=null;V=new Color(0,0,0);T=0;o=!1;R=null;l=null;Bz=null;F=null;s=null;Jz.set(0,0,z.canvas.width,z.canvas.height);Xz.set(0,0,z.canvas.width,z.canvas.height);G.reset();U.reset();k.reset()}return{buffers:{color:G,depth:U,stencil:k},enable:Az,disable:lz,bindFramebuffer:fz,drawBuffers:Pz,useProgram:gz,setBlending:nz,setMaterial:qJ,setFlipSided:NJ,setCullFace:oz,setLineWidth:JJ,setPolygonOffset:BJ,setScissorTest:GJ,activeTexture:ZJ,bindTexture:A,unbindTexture:UJ,compressedTexImage2D:_z,compressedTexImage3D:tz,texImage2D:W,texImage3D:L,pixelStorei:m,getParameter:i,updateUBOMapping:x,uniformBlockBinding:p,texStorage2D:QJ,texStorage3D:N,texSubImage2D:Dz,texSubImage3D:uz,compressedTexSubImage2D:Lz,compressedTexSubImage3D:Cz,scissor:zz,viewport:Wz,reset:Qz}}function F6(z,Q,J,$,Z,G,U){const k=Q.has("WEBGL_multisampled_render_to_texture")?Q.get("WEBGL_multisampled_render_to_texture"):null,d=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),C=new Vector2,g=new WeakMap,h=new Set;let E;const M=new WeakMap,S=new Set,_=new FinalizationRegistry((N)=>S.delete(N));let D=!1;try{D=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch(N){}function B(N,W){return D?new OffscreenCanvas(N,W):lQ("canvas")}function X(N,W,L){let i=1;const m=QJ(N);if(m.width>L||m.height>L)i=L/Math.max(m.width,m.height);if(i<1)if(typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&N instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&N instanceof ImageBitmap||typeof VideoFrame<"u"&&N instanceof VideoFrame){const zz=Math.floor(i*m.width),Wz=Math.floor(i*m.height);if(E===void 0)E=B(zz,Wz);const x=W?B(zz,Wz):E;x.width=zz;x.height=Wz;x.getContext("2d").drawImage(N,0,0,zz,Wz);warn("WebGLRenderer: Texture has been resized from ("+m.width+"x"+m.height+") to ("+zz+"x"+Wz+").");return x}else{if("data"in N)warn("WebGLRenderer: Image in DataTexture is too big ("+m.width+"x"+m.height+").");return N}return N}function P(N){return N.generateMipmaps}function I(N){z.generateMipmap(N)}function O(N){if(N.isWebGLCubeRenderTarget)return z.TEXTURE_CUBE_MAP;if(N.isWebGL3DRenderTarget)return z.TEXTURE_3D;if(N.isWebGLArrayRenderTarget||N.isCompressedArrayTexture)return z.TEXTURE_2D_ARRAY;return z.TEXTURE_2D}function v(N,W,L,i,m,zz=!1){if(N!==null){if(z[N]!==void 0)return z[N];warn("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+N+"'")}let Wz;if(i){Wz=Q.get("EXT_texture_norm16");if(!Wz)warn("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension")}let x=W;if(W===z.RED){if(L===z.FLOAT)x=z.R32F;if(L===z.HALF_FLOAT)x=z.R16F;if(L===z.UNSIGNED_BYTE)x=z.R8;if(L===z.UNSIGNED_SHORT&&Wz)x=Wz.R16_EXT;if(L===z.SHORT&&Wz)x=Wz.R16_SNORM_EXT}if(W===z.RED_INTEGER){if(L===z.UNSIGNED_BYTE)x=z.R8UI;if(L===z.UNSIGNED_SHORT)x=z.R16UI;if(L===z.UNSIGNED_INT)x=z.R32UI;if(L===z.BYTE)x=z.R8I;if(L===z.SHORT)x=z.R16I;if(L===z.INT)x=z.R32I}if(W===z.RG){if(L===z.FLOAT)x=z.RG32F;if(L===z.HALF_FLOAT)x=z.RG16F;if(L===z.UNSIGNED_BYTE)x=z.RG8;if(L===z.UNSIGNED_SHORT&&Wz)x=Wz.RG16_EXT;if(L===z.SHORT&&Wz)x=Wz.RG16_SNORM_EXT}if(W===z.RG_INTEGER){if(L===z.UNSIGNED_BYTE)x=z.RG8UI;if(L===z.UNSIGNED_SHORT)x=z.RG16UI;if(L===z.UNSIGNED_INT)x=z.RG32UI;if(L===z.BYTE)x=z.RG8I;if(L===z.SHORT)x=z.RG16I;if(L===z.INT)x=z.RG32I}if(W===z.RGB_INTEGER){if(L===z.UNSIGNED_BYTE)x=z.RGB8UI;if(L===z.UNSIGNED_SHORT)x=z.RGB16UI;if(L===z.UNSIGNED_INT)x=z.RGB32UI;if(L===z.BYTE)x=z.RGB8I;if(L===z.SHORT)x=z.RGB16I;if(L===z.INT)x=z.RGB32I}if(W===z.RGBA_INTEGER){if(L===z.UNSIGNED_BYTE)x=z.RGBA8UI;if(L===z.UNSIGNED_SHORT)x=z.RGBA16UI;if(L===z.UNSIGNED_INT)x=z.RGBA32UI;if(L===z.BYTE)x=z.RGBA8I;if(L===z.SHORT)x=z.RGBA16I;if(L===z.INT)x=z.RGBA32I}if(W===z.RGB){if(L===z.UNSIGNED_SHORT&&Wz)x=Wz.RGB16_EXT;if(L===z.SHORT&&Wz)x=Wz.RGB16_SNORM_EXT;if(L===z.UNSIGNED_INT_5_9_9_9_REV)x=z.RGB9_E5;if(L===z.UNSIGNED_INT_10F_11F_11F_REV)x=z.R11F_G11F_B10F}if(W===z.RGBA){const p=zz?LinearTransfer:ColorManagement.getTransfer(m);if(L===z.FLOAT)x=z.RGBA32F;if(L===z.HALF_FLOAT)x=z.RGBA16F;if(L===z.UNSIGNED_BYTE)x=p===SRGBTransfer?z.SRGB8_ALPHA8:z.RGBA8;if(L===z.UNSIGNED_SHORT&&Wz)x=Wz.RGBA16_EXT;if(L===z.SHORT&&Wz)x=Wz.RGBA16_SNORM_EXT;if(L===z.UNSIGNED_SHORT_4_4_4_4)x=z.RGBA4;if(L===z.UNSIGNED_SHORT_5_5_5_1)x=z.RGB5_A1}if(x===z.R16F||x===z.R32F||x===z.RG16F||x===z.RG32F||x===z.RGBA16F||x===z.RGBA32F)Q.get("EXT_color_buffer_float");return x}function q(N,W){let L;if(N){if(W===null||W===UnsignedIntType||W===UnsignedInt248Type)L=z.DEPTH24_STENCIL8;else if(W===FloatType)L=z.DEPTH32F_STENCIL8;else if(W===UnsignedShortType){L=z.DEPTH24_STENCIL8;warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")}}else if(W===null||W===UnsignedIntType||W===UnsignedInt248Type)L=z.DEPTH_COMPONENT24;else if(W===FloatType)L=z.DEPTH_COMPONENT32F;else if(W===UnsignedShortType)L=z.DEPTH_COMPONENT16;return L}function V(N,W){if(P(N)===!0||N.isFramebufferTexture&&N.minFilter!==NearestFilter&&N.minFilter!==LinearFilter)return Math.log2(Math.max(W.width,W.height))+1;else if(N.mipmaps.length>0)return N.mipmaps.length;else if(N.isCompressedTexture&&Array.isArray(N.image))return W.mipmaps.length;else return 1}function T(N){const W=new WeakRef(N);$.get(N).__ref=W;S.add(W);_.register(N,W,W)}function o(N){const W=$.get(N).__ref;if(W===void 0)return;S.delete(W);_.unregister(W)}function R(N){Bz(N.target)}function l(N){F(N.target)}function Bz(N){N.removeEventListener("dispose",R);o(N);a(N);if(N.isVideoTexture)g.delete(N);if(N.isHTMLTexture)h.delete(N)}function F(N){N.removeEventListener("dispose",l);o(N);Iz(N)}function s(){for(const N of S){const W=N.deref();if(W===void 0)continue;if(W.isRenderTarget===!0)F(W);else Bz(W)}S.clear();h.clear()}function a(N){const W=$.get(N);if(W.__webglInit===void 0)return;const L=N.source,i=M.get(L);if(i){const m=i[W.__cacheKey];m.usedTimes--;if(m.usedTimes===0)j(N);if(Object.keys(i).length===0)M.delete(L)}$.remove(N)}function j(N){const W=$.get(N);z.deleteTexture(W.__webglTexture);const L=N.source,i=M.get(L);delete i[W.__cacheKey];U.memory.textures--}function Iz(N){const W=$.get(N);if(W.__depthDisposeCallback)W.__depthDisposeCallback();const L=N.depthTexture;if(L&&L.renderTarget===N)Bz(L);if(N.isWebGLCubeRenderTarget)for(let m=0;m<6;m++){if(Array.isArray(W.__webglFramebuffer[m]))for(let zz=0;zz<W.__webglFramebuffer[m].length;zz++)z.deleteFramebuffer(W.__webglFramebuffer[m][zz]);else z.deleteFramebuffer(W.__webglFramebuffer[m]);if(W.__webglDepthbuffer)z.deleteRenderbuffer(W.__webglDepthbuffer[m])}else{if(Array.isArray(W.__webglFramebuffer))for(let m=0;m<W.__webglFramebuffer.length;m++)z.deleteFramebuffer(W.__webglFramebuffer[m]);else z.deleteFramebuffer(W.__webglFramebuffer);if(W.__webglDepthbuffer)z.deleteRenderbuffer(W.__webglDepthbuffer);if(W.__webglMultisampledFramebuffer)z.deleteFramebuffer(W.__webglMultisampledFramebuffer);if(W.__webglColorRenderbuffer){for(let m=0;m<W.__webglColorRenderbuffer.length;m++)if(W.__webglColorRenderbuffer[m])z.deleteRenderbuffer(W.__webglColorRenderbuffer[m])}if(W.__webglDepthRenderbuffer)z.deleteRenderbuffer(W.__webglDepthRenderbuffer)}const i=N.textures;for(let m=0,zz=i.length;m<zz;m++){const Wz=$.get(i[m]);if(Wz.__webglTexture){z.deleteTexture(Wz.__webglTexture);U.memory.textures--}$.remove(i[m])}$.remove(N)}let n=0;function t(){n=0}function Gz(){return n}function Mz(N){n=N}function c(){const N=n;if(N>=Z.maxTextures)warn("WebGLTextures: Trying to use "+(N+1)+" texture units while this GPU supports only "+Z.maxTextures);n+=1;return N}function Jz(N){const W=[];W.push(N.wrapS);W.push(N.wrapT);W.push(N.wrapR||0);W.push(N.magFilter);W.push(N.minFilter);W.push(N.anisotropy);W.push(N.internalFormat);W.push(N.format);W.push(N.type);W.push(N.generateMipmaps);W.push(N.mipmapsAutoUpdate);W.push(N.premultiplyAlpha);W.push(N.flipY);W.push(N.unpackAlignment);W.push(N.colorSpace);return W.join()}function Xz(N,W){const L=$.get(N);if(N.isVideoTexture)Lz(N);if(N.isRenderTargetTexture===!1&&N.isExternalTexture!==!0&&N.version>0&&L.__version!==N.version){const i=N.image;if(i===null)warn("WebGLRenderer: Texture marked for update but no image data found.");else if(i.complete===!1)warn("WebGLRenderer: Texture marked for update but image is incomplete");else{qJ(L,N,W);return}}else if(N.isExternalTexture)L.__webglTexture=N.sourceTexture?N.sourceTexture:null;J.bindTexture(z.TEXTURE_2D,L.__webglTexture,z.TEXTURE0+W)}function yz(N,W){const L=$.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&L.__version!==N.version){qJ(L,N,W);return}else if(N.isExternalTexture)L.__webglTexture=N.sourceTexture?N.sourceTexture:null;J.bindTexture(z.TEXTURE_2D_ARRAY,L.__webglTexture,z.TEXTURE0+W)}function wz(N,W){const L=$.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&L.__version!==N.version){qJ(L,N,W);return}J.bindTexture(z.TEXTURE_3D,L.__webglTexture,z.TEXTURE0+W)}function Az(N,W){const L=$.get(N);if(N.version>0&&L.__version!==N.version){NJ(L,N,W);return}J.bindTexture(z.TEXTURE_CUBE_MAP,L.__webglTexture,z.TEXTURE0+W)}const lz={[RepeatWrapping]:z.REPEAT,[ClampToEdgeWrapping]:z.CLAMP_TO_EDGE,[MirroredRepeatWrapping]:z.MIRRORED_REPEAT},fz={[NearestFilter]:z.NEAREST,[NearestMipmapNearestFilter]:z.NEAREST_MIPMAP_NEAREST,[NearestMipmapLinearFilter]:z.NEAREST_MIPMAP_LINEAR,[LinearFilter]:z.LINEAR,[LinearMipmapNearestFilter]:z.LINEAR_MIPMAP_NEAREST,[LinearMipmapLinearFilter]:z.LINEAR_MIPMAP_LINEAR},Pz={[NeverCompare]:z.NEVER,[AlwaysCompare]:z.ALWAYS,[LessCompare]:z.LESS,[LessEqualCompare]:z.LEQUAL,[EqualCompare]:z.EQUAL,[GreaterEqualCompare]:z.GEQUAL,[GreaterCompare]:z.GREATER,[NotEqualCompare]:z.NOTEQUAL};function gz(N,W){if(W.type===FloatType&&Q.has("OES_texture_float_linear")===!1&&(W.magFilter===LinearFilter||W.magFilter===LinearMipmapNearestFilter||W.magFilter===NearestMipmapLinearFilter||W.magFilter===LinearMipmapLinearFilter||W.minFilter===LinearFilter||W.minFilter===LinearMipmapNearestFilter||W.minFilter===NearestMipmapLinearFilter||W.minFilter===LinearMipmapLinearFilter))warn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.");z.texParameteri(N,z.TEXTURE_WRAP_S,lz[W.wrapS]);z.texParameteri(N,z.TEXTURE_WRAP_T,lz[W.wrapT]);if(N===z.TEXTURE_3D||N===z.TEXTURE_2D_ARRAY)z.texParameteri(N,z.TEXTURE_WRAP_R,lz[W.wrapR]);z.texParameteri(N,z.TEXTURE_MAG_FILTER,fz[W.magFilter]);z.texParameteri(N,z.TEXTURE_MIN_FILTER,fz[W.minFilter]);if(W.compareFunction){z.texParameteri(N,z.TEXTURE_COMPARE_MODE,z.COMPARE_REF_TO_TEXTURE);z.texParameteri(N,z.TEXTURE_COMPARE_FUNC,Pz[W.compareFunction])}if(Q.has("EXT_texture_filter_anisotropic")===!0){if(W.magFilter===NearestFilter)return;if(W.minFilter!==NearestMipmapLinearFilter&&W.minFilter!==LinearMipmapLinearFilter)return;if(W.type===FloatType&&Q.has("OES_texture_float_linear")===!1)return;if(W.anisotropy>1||$.get(W).__currentAnisotropy){const L=Q.get("EXT_texture_filter_anisotropic");z.texParameterf(N,L.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(W.anisotropy,Z.getMaxAnisotropy()));$.get(W).__currentAnisotropy=W.anisotropy}}}function hz(N,W){let L=!1;if(N.__webglInit===void 0){N.__webglInit=!0;W.addEventListener("dispose",R);T(W)}const i=W.source;let m=M.get(i);if(m===void 0){m={};M.set(i,m)}const zz=Jz(W);if(zz!==N.__cacheKey){if(m[zz]===void 0){m[zz]={texture:z.createTexture(),usedTimes:0};U.memory.textures++;L=!0}m[zz].usedTimes++;const Wz=m[N.__cacheKey];if(Wz!==void 0){m[N.__cacheKey].usedTimes--;if(Wz.usedTimes===0)j(W)}N.__cacheKey=zz;N.__webglTexture=m[zz].texture}return L}function cz(N,W,L){return Math.floor(Math.floor(N/L)/W)}function nz(N,W,L,i){const m=4,zz=N.updateRanges;if(zz.length===0)J.texSubImage2D(z.TEXTURE_2D,0,0,0,W.width,W.height,L,i,W.data);else{zz.sort((Y,u)=>Y.start-u.start);let Wz=0;for(let Y=1;Y<zz.length;Y++){const u=zz[Wz],b=zz[Y],r=u.start+u.count,e=cz(b.start,W.width,m),qz=cz(u.start,W.width,m);if(b.start<=r+1&&e===qz&&cz(b.start+b.count-1,W.width,m)===e)u.count=Math.max(u.count,b.start+b.count-u.start);else{++Wz;zz[Wz]=b}}zz.length=Wz+1;const x=J.getParameter(z.UNPACK_ROW_LENGTH),p=J.getParameter(z.UNPACK_SKIP_PIXELS),Qz=J.getParameter(z.UNPACK_SKIP_ROWS);J.pixelStorei(z.UNPACK_ROW_LENGTH,W.width);for(let Y=0,u=zz.length;Y<u;Y++){const b=zz[Y],r=Math.floor(b.start/m),e=Math.ceil(b.count/m),qz=r%W.width,Oz=Math.floor(r/W.width),Ez=e,Nz=1;J.pixelStorei(z.UNPACK_SKIP_PIXELS,qz);J.pixelStorei(z.UNPACK_SKIP_ROWS,Oz);J.texSubImage2D(z.TEXTURE_2D,0,qz,Oz,Ez,Nz,L,i,W.data)}N.clearUpdateRanges();J.pixelStorei(z.UNPACK_ROW_LENGTH,x);J.pixelStorei(z.UNPACK_SKIP_PIXELS,p);J.pixelStorei(z.UNPACK_SKIP_ROWS,Qz)}}function qJ(N,W,L){let i=z.TEXTURE_2D;if(W.isDataArrayTexture||W.isCompressedArrayTexture)i=z.TEXTURE_2D_ARRAY;if(W.isData3DTexture)i=z.TEXTURE_3D;const m=hz(N,W),zz=W.source;J.bindTexture(i,N.__webglTexture,z.TEXTURE0+L);const Wz=$.get(zz);if(zz.version!==Wz.__version||m===!0){J.activeTexture(z.TEXTURE0+L);if((typeof ImageBitmap<"u"&&W.image instanceof ImageBitmap)===!1){const Nz=ColorManagement.getPrimaries(ColorManagement.workingColorSpace),Fz=W.colorSpace===NoColorSpace?null:ColorManagement.getPrimaries(W.colorSpace),Rz=W.colorSpace===NoColorSpace||Nz===Fz?z.NONE:z.BROWSER_DEFAULT_WEBGL;J.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,W.flipY);J.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,W.premultiplyAlpha);J.pixelStorei(z.UNPACK_COLORSPACE_CONVERSION_WEBGL,Rz)}J.pixelStorei(z.UNPACK_ALIGNMENT,W.unpackAlignment);let p=X(W.image,!1,Z.maxTextureSize);p=Cz(W,p);const Qz=G.convert(W.format,W.colorSpace),Y=G.convert(W.type);let u=v(W.internalFormat,Qz,Y,W.normalized,W.colorSpace,W.isVideoTexture);gz(i,W);let b;const r=W.mipmaps,e=W.isVideoTexture!==!0,qz=Wz.__version===void 0||m===!0,Oz=zz.dataReady,Ez=V(W,p);if(W.isDepthTexture){u=q(W.format===DepthStencilFormat,W.type);if(qz)if(e)J.texStorage2D(z.TEXTURE_2D,1,u,p.width,p.height);else J.texImage2D(z.TEXTURE_2D,0,u,p.width,p.height,0,Qz,Y,null)}else if(W.isDataTexture)if(r.length>0){if(e&&qz)J.texStorage2D(z.TEXTURE_2D,Ez,u,r[0].width,r[0].height);for(let Nz=0,Fz=r.length;Nz<Fz;Nz++){b=r[Nz];if(e){if(Oz)J.texSubImage2D(z.TEXTURE_2D,Nz,0,0,b.width,b.height,Qz,Y,b.data)}else J.texImage2D(z.TEXTURE_2D,Nz,u,b.width,b.height,0,Qz,Y,b.data)}W.generateMipmaps=!1}else if(e){if(qz)J.texStorage2D(z.TEXTURE_2D,Ez,u,p.width,p.height);if(Oz)nz(W,p,Qz,Y)}else J.texImage2D(z.TEXTURE_2D,0,u,p.width,p.height,0,Qz,Y,p.data);else if(W.isCompressedTexture)if(W.isCompressedArrayTexture){if(e&&qz)J.texStorage3D(z.TEXTURE_2D_ARRAY,Ez,u,r[0].width,r[0].height,p.depth);for(let Nz=0,Fz=r.length;Nz<Fz;Nz++){b=r[Nz];if(W.format!==RGBAFormat)if(Qz!==null)if(e){if(Oz)if(W.layerUpdates.size>0){const Rz=aJ(b.width,b.height,W.format,W.type);for(const Zz of W.layerUpdates){const bz=b.data.subarray(Zz*Rz/b.data.BYTES_PER_ELEMENT,(Zz+1)*Rz/b.data.BYTES_PER_ELEMENT);J.compressedTexSubImage3D(z.TEXTURE_2D_ARRAY,Nz,0,0,Zz,b.width,b.height,1,Qz,bz)}}else J.compressedTexSubImage3D(z.TEXTURE_2D_ARRAY,Nz,0,0,0,b.width,b.height,p.depth,Qz,b.data)}else J.compressedTexImage3D(z.TEXTURE_2D_ARRAY,Nz,u,b.width,b.height,p.depth,0,b.data,0,0);else warn("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else if(e){if(Oz)J.texSubImage3D(z.TEXTURE_2D_ARRAY,Nz,0,0,0,b.width,b.height,p.depth,Qz,Y,b.data)}else J.texImage3D(z.TEXTURE_2D_ARRAY,Nz,u,b.width,b.height,p.depth,0,Qz,Y,b.data)}if(W.layerUpdates.size>0)W.clearLayerUpdates()}else{if(e&&qz)J.texStorage2D(z.TEXTURE_2D,Ez,u,r[0].width,r[0].height);for(let Nz=0,Fz=r.length;Nz<Fz;Nz++){b=r[Nz];if(W.format!==RGBAFormat)if(Qz!==null)if(e){if(Oz)J.compressedTexSubImage2D(z.TEXTURE_2D,Nz,0,0,b.width,b.height,Qz,b.data)}else J.compressedTexImage2D(z.TEXTURE_2D,Nz,u,b.width,b.height,0,b.data);else warn("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else if(e){if(Oz)J.texSubImage2D(z.TEXTURE_2D,Nz,0,0,b.width,b.height,Qz,Y,b.data)}else J.texImage2D(z.TEXTURE_2D,Nz,u,b.width,b.height,0,Qz,Y,b.data)}}else if(W.isDataArrayTexture)if(e){if(qz)J.texStorage3D(z.TEXTURE_2D_ARRAY,Ez,u,p.width,p.height,p.depth);if(Oz)if(W.layerUpdates.size>0){const Nz=aJ(p.width,p.height,W.format,W.type);for(const Fz of W.layerUpdates){const Rz=p.data.subarray(Fz*Nz/p.data.BYTES_PER_ELEMENT,(Fz+1)*Nz/p.data.BYTES_PER_ELEMENT);J.texSubImage3D(z.TEXTURE_2D_ARRAY,0,0,0,Fz,p.width,p.height,1,Qz,Y,Rz)}W.clearLayerUpdates()}else J.texSubImage3D(z.TEXTURE_2D_ARRAY,0,0,0,0,p.width,p.height,p.depth,Qz,Y,p.data)}else J.texImage3D(z.TEXTURE_2D_ARRAY,0,u,p.width,p.height,p.depth,0,Qz,Y,p.data);else if(W.isData3DTexture)if(e){if(qz)J.texStorage3D(z.TEXTURE_3D,Ez,u,p.width,p.height,p.depth);if(Oz)J.texSubImage3D(z.TEXTURE_3D,0,0,0,0,p.width,p.height,p.depth,Qz,Y,p.data)}else J.texImage3D(z.TEXTURE_3D,0,u,p.width,p.height,p.depth,0,Qz,Y,p.data);else if(W.isFramebufferTexture){if(qz)if(e)J.texStorage2D(z.TEXTURE_2D,Ez,u,p.width,p.height);else{let{width:Nz,height:Fz}=p;for(let Rz=0;Rz<Ez;Rz++){J.texImage2D(z.TEXTURE_2D,Rz,u,Nz,Fz,0,Qz,Y,null);Nz>>=1;Fz>>=1}}}else if(W.isHTMLTexture){if("texElementImage2D"in z){const Nz=z.canvas;if(!Nz.hasAttribute("layoutsubtree"))Nz.setAttribute("layoutsubtree","true");if(p.parentNode!==Nz){Nz.appendChild(p);h.add(W);Nz.onpaint=(Fz)=>{const Rz=Fz.changedElements;for(const Zz of h)if(Rz.includes(Zz.image))Zz.needsUpdate=!0};Nz.requestPaint();return}if(z.texElementImage2D.length===3)z.texElementImage2D(z.TEXTURE_2D,z.RGBA8,p);else{const Fz=0,Rz=z.RGBA,Zz=z.RGBA,bz=z.UNSIGNED_BYTE;z.texElementImage2D(z.TEXTURE_2D,Fz,Rz,Zz,bz,p)}z.texParameteri(z.TEXTURE_2D,z.TEXTURE_MIN_FILTER,z.LINEAR);z.texParameteri(z.TEXTURE_2D,z.TEXTURE_WRAP_S,z.CLAMP_TO_EDGE);z.texParameteri(z.TEXTURE_2D,z.TEXTURE_WRAP_T,z.CLAMP_TO_EDGE)}}else if(r.length>0){if(e&&qz){const Nz=QJ(r[0]);J.texStorage2D(z.TEXTURE_2D,Ez,u,Nz.width,Nz.height)}for(let Nz=0,Fz=r.length;Nz<Fz;Nz++){b=r[Nz];if(e){if(Oz)J.texSubImage2D(z.TEXTURE_2D,Nz,0,0,Qz,Y,b)}else J.texImage2D(z.TEXTURE_2D,Nz,u,Qz,Y,b)}W.generateMipmaps=!1}else if(e){if(qz){const Nz=QJ(p);J.texStorage2D(z.TEXTURE_2D,Ez,u,Nz.width,Nz.height)}if(Oz)J.texSubImage2D(z.TEXTURE_2D,0,0,0,Qz,Y,p)}else J.texImage2D(z.TEXTURE_2D,0,u,Qz,Y,p);if(P(W)&&W.mipmapsAutoUpdate===!0)I(i);Wz.__version=zz.version;if(W.onUpdate)W.onUpdate(W)}N.__version=W.version}function NJ(N,W,L){if(W.image.length!==6)return;const i=hz(N,W),m=W.source;J.bindTexture(z.TEXTURE_CUBE_MAP,N.__webglTexture,z.TEXTURE0+L);const zz=$.get(m);if(m.version!==zz.__version||i===!0){J.activeTexture(z.TEXTURE0+L);const Wz=ColorManagement.getPrimaries(ColorManagement.workingColorSpace),x=W.colorSpace===NoColorSpace?null:ColorManagement.getPrimaries(W.colorSpace),p=W.colorSpace===NoColorSpace||Wz===x?z.NONE:z.BROWSER_DEFAULT_WEBGL;J.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,W.flipY);J.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,W.premultiplyAlpha);J.pixelStorei(z.UNPACK_ALIGNMENT,W.unpackAlignment);J.pixelStorei(z.UNPACK_COLORSPACE_CONVERSION_WEBGL,p);const Qz=W.isCompressedTexture||W.image[0].isCompressedTexture,Y=W.image[0]&&W.image[0].isDataTexture,u=[];for(let Zz=0;Zz<6;Zz++){if(!Qz&&!Y)u[Zz]=X(W.image[Zz],!0,Z.maxCubemapSize);else u[Zz]=Y?W.image[Zz].image:W.image[Zz];u[Zz]=Cz(W,u[Zz])}const b=u[0],r=G.convert(W.format,W.colorSpace),e=G.convert(W.type);let qz=v(W.internalFormat,r,e,W.normalized,W.colorSpace);const Oz=W.isVideoTexture!==!0,Ez=zz.__version===void 0||i===!0,Nz=m.dataReady;let Fz=V(W,b);gz(z.TEXTURE_CUBE_MAP,W);let Rz;if(W.isDepthTexture){qz=q(W.format===DepthStencilFormat,W.type);if(Ez)if(Oz)J.texStorage2D(z.TEXTURE_CUBE_MAP,1,qz,b.width,b.height);else for(let Zz=0;Zz<6;Zz++)J.texImage2D(z.TEXTURE_CUBE_MAP_POSITIVE_X+Zz,0,qz,b.width,b.height,0,r,e,null)}else if(Qz){if(Oz&&Ez)J.texStorage2D(z.TEXTURE_CUBE_MAP,Fz,qz,b.width,b.height);for(let Zz=0;Zz<6;Zz++){Rz=u[Zz].mipmaps;for(let bz=0;bz<Rz.length;bz++){const rz=Rz[bz];if(W.format!==RGBAFormat)if(r!==null)if(Oz){if(Nz)J.compressedTexSubImage2D(z.TEXTURE_CUBE_MAP_POSITIVE_X+Zz,bz,0,0,rz.width,rz.height,r,rz.data)}else J.compressedTexImage2D(z.TEXTURE_CUBE_MAP_POSITIVE_X+Zz,bz,qz,rz.width,rz.height,0,rz.data);else warn("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()");else if(Oz){if(Nz)J.texSubImage2D(z.TEXTURE_CUBE_MAP_POSITIVE_X+Zz,bz,0,0,rz.width,rz.height,r,e,rz.data)}else J.texImage2D(z.TEXTURE_CUBE_MAP_POSITIVE_X+Zz,bz,qz,rz.width,rz.height,0,r,e,rz.data)}}}else{Rz=W.mipmaps;if(Oz&&Ez){if(Rz.length>0)Fz++;const Zz=QJ(u[0]);J.texStorage2D(z.TEXTURE_CUBE_MAP,Fz,qz,Zz.width,Zz.height)}for(let Zz=0;Zz<6;Zz++)if(Y){if(Oz){if(Nz)J.texSubImage2D(z.TEXTURE_CUBE_MAP_POSITIVE_X+Zz,0,0,0,u[Zz].width,u[Zz].height,r,e,u[Zz].data)}else J.texImage2D(z.TEXTURE_CUBE_MAP_POSITIVE_X+Zz,0,qz,u[Zz].width,u[Zz].height,0,r,e,u[Zz].data);for(let bz=0;bz<Rz.length;bz++){const kJ=Rz[bz].image[Zz].image;if(Oz){if(Nz)J.texSubImage2D(z.TEXTURE_CUBE_MAP_POSITIVE_X+Zz,bz+1,0,0,kJ.width,kJ.height,r,e,kJ.data)}else J.texImage2D(z.TEXTURE_CUBE_MAP_POSITIVE_X+Zz,bz+1,qz,kJ.width,kJ.height,0,r,e,kJ.data)}}else{if(Oz){if(Nz)J.texSubImage2D(z.TEXTURE_CUBE_MAP_POSITIVE_X+Zz,0,0,0,r,e,u[Zz])}else J.texImage2D(z.TEXTURE_CUBE_MAP_POSITIVE_X+Zz,0,qz,r,e,u[Zz]);for(let bz=0;bz<Rz.length;bz++){const rz=Rz[bz];if(Oz){if(Nz)J.texSubImage2D(z.TEXTURE_CUBE_MAP_POSITIVE_X+Zz,bz+1,0,0,r,e,rz.image[Zz])}else J.texImage2D(z.TEXTURE_CUBE_MAP_POSITIVE_X+Zz,bz+1,qz,r,e,rz.image[Zz])}}}if(P(W)&&W.mipmapsAutoUpdate===!0)I(z.TEXTURE_CUBE_MAP);zz.__version=m.version;if(W.onUpdate)W.onUpdate(W)}N.__version=W.version}function oz(N,W,L,i,m,zz){const Wz=G.convert(L.format,L.colorSpace),x=G.convert(L.type),p=v(L.internalFormat,Wz,x,L.normalized,L.colorSpace),Qz=$.get(W),Y=$.get(L);Y.__renderTarget=W;if(!Qz.__hasExternalTextures){const u=Math.max(1,W.width>>zz),b=Math.max(1,W.height>>zz);if(m===z.TEXTURE_3D||m===z.TEXTURE_2D_ARRAY)J.texImage3D(m,zz,p,u,b,W.depth,0,Wz,x,null);else J.texImage2D(m,zz,p,u,b,0,Wz,x,null)}J.bindFramebuffer(z.FRAMEBUFFER,N);if(uz(W))k.framebufferTexture2DMultisampleEXT(z.FRAMEBUFFER,i,m,Y.__webglTexture,0,Dz(W));else if(m===z.TEXTURE_2D||m>=z.TEXTURE_CUBE_MAP_POSITIVE_X&&m<=z.TEXTURE_CUBE_MAP_NEGATIVE_Z)z.framebufferTexture2D(z.FRAMEBUFFER,i,m,Y.__webglTexture,zz);J.bindFramebuffer(z.FRAMEBUFFER,null)}function JJ(N,W,L){z.bindRenderbuffer(z.RENDERBUFFER,N);if(W.depthBuffer){const i=W.depthTexture,m=i&&i.isDepthTexture?i.type:null,zz=q(W.stencilBuffer,m),Wz=W.stencilBuffer?z.DEPTH_STENCIL_ATTACHMENT:z.DEPTH_ATTACHMENT;if(uz(W))k.renderbufferStorageMultisampleEXT(z.RENDERBUFFER,Dz(W),zz,W.width,W.height);else if(L)z.renderbufferStorageMultisample(z.RENDERBUFFER,Dz(W),zz,W.width,W.height);else z.renderbufferStorage(z.RENDERBUFFER,zz,W.width,W.height);z.framebufferRenderbuffer(z.FRAMEBUFFER,Wz,z.RENDERBUFFER,N)}else{const i=W.textures;for(let m=0;m<i.length;m++){const zz=i[m],Wz=G.convert(zz.format,zz.colorSpace),x=G.convert(zz.type),p=v(zz.internalFormat,Wz,x,zz.normalized,zz.colorSpace);if(uz(W))k.renderbufferStorageMultisampleEXT(z.RENDERBUFFER,Dz(W),p,W.width,W.height);else if(L)z.renderbufferStorageMultisample(z.RENDERBUFFER,Dz(W),p,W.width,W.height);else z.renderbufferStorage(z.RENDERBUFFER,p,W.width,W.height)}}z.bindRenderbuffer(z.RENDERBUFFER,null)}function BJ(N,W,L){const i=W.isWebGLCubeRenderTarget===!0;J.bindFramebuffer(z.FRAMEBUFFER,N);if(!(W.depthTexture&&W.depthTexture.isDepthTexture))throw Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const m=$.get(W.depthTexture);m.__renderTarget=W;const zz=i?W.depthTexture.image[0]:W.depthTexture.image;if(!m.__webglTexture||zz.width!==W.width||zz.height!==W.height){zz.width=W.width;zz.height=W.height;W.depthTexture.needsUpdate=!0}if(i)Az(W.depthTexture,0);else Xz(W.depthTexture,0);const Wz=m.__webglTexture,x=Dz(W),p=i?z.TEXTURE_CUBE_MAP_POSITIVE_X+L:z.TEXTURE_2D,Qz=W.depthTexture.format===DepthStencilFormat?z.DEPTH_STENCIL_ATTACHMENT:z.DEPTH_ATTACHMENT;if(W.depthTexture.format===DepthFormat)if(uz(W))k.framebufferTexture2DMultisampleEXT(z.FRAMEBUFFER,Qz,p,Wz,0,x);else z.framebufferTexture2D(z.FRAMEBUFFER,Qz,p,Wz,0);else if(W.depthTexture.format===DepthStencilFormat)if(uz(W))k.framebufferTexture2DMultisampleEXT(z.FRAMEBUFFER,Qz,p,Wz,0,x);else z.framebufferTexture2D(z.FRAMEBUFFER,Qz,p,Wz,0);else throw Error("THREE.WebGLTextures: Unknown depthTexture format.")}function GJ(N){const W=$.get(N),L=N.isWebGLCubeRenderTarget===!0;if(W.__boundDepthTexture!==N.depthTexture){const i=N.depthTexture;if(W.__depthDisposeCallback)W.__depthDisposeCallback();if(i){const m=()=>{delete W.__boundDepthTexture;delete W.__depthDisposeCallback;i.removeEventListener("dispose",m)};i.addEventListener("dispose",m);W.__depthDisposeCallback=m}W.__boundDepthTexture=i}if(N.depthTexture&&!W.__autoAllocateDepthBuffer)if(L)for(let i=0;i<6;i++)BJ(W.__webglFramebuffer[i],N,i);else if(N.texture.mipmaps.length>0)BJ(W.__webglFramebuffer[0],N,0);else BJ(W.__webglFramebuffer,N,0);else if(L){W.__webglDepthbuffer=[];for(let i=0;i<6;i++){J.bindFramebuffer(z.FRAMEBUFFER,W.__webglFramebuffer[i]);if(W.__webglDepthbuffer[i]===void 0){W.__webglDepthbuffer[i]=z.createRenderbuffer();JJ(W.__webglDepthbuffer[i],N,!1)}else{const m=N.stencilBuffer?z.DEPTH_STENCIL_ATTACHMENT:z.DEPTH_ATTACHMENT,zz=W.__webglDepthbuffer[i];z.bindRenderbuffer(z.RENDERBUFFER,zz);z.framebufferRenderbuffer(z.FRAMEBUFFER,m,z.RENDERBUFFER,zz)}}}else{if(N.texture.mipmaps.length>0)J.bindFramebuffer(z.FRAMEBUFFER,W.__webglFramebuffer[0]);else J.bindFramebuffer(z.FRAMEBUFFER,W.__webglFramebuffer);if(W.__webglDepthbuffer===void 0){W.__webglDepthbuffer=z.createRenderbuffer();JJ(W.__webglDepthbuffer,N,!1)}else{const m=N.stencilBuffer?z.DEPTH_STENCIL_ATTACHMENT:z.DEPTH_ATTACHMENT,zz=W.__webglDepthbuffer;z.bindRenderbuffer(z.RENDERBUFFER,zz);z.framebufferRenderbuffer(z.FRAMEBUFFER,m,z.RENDERBUFFER,zz)}}J.bindFramebuffer(z.FRAMEBUFFER,null)}function ZJ(N,W,L){const i=$.get(N);if(W!==void 0)oz(i.__webglFramebuffer,N,N.texture,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,0);if(L!==void 0)GJ(N)}function A(N){const W=N.texture,L=$.get(N),i=$.get(W);N.addEventListener("dispose",l);T(N);const m=N.textures,zz=N.isWebGLCubeRenderTarget===!0,Wz=m.length>1;if(!Wz){if(i.__webglTexture===void 0)i.__webglTexture=z.createTexture();i.__version=W.version;U.memory.textures++}if(zz){L.__webglFramebuffer=[];for(let x=0;x<6;x++)if(W.mipmaps.length>0){L.__webglFramebuffer[x]=[];for(let p=0;p<W.mipmaps.length;p++)L.__webglFramebuffer[x][p]=z.createFramebuffer()}else L.__webglFramebuffer[x]=z.createFramebuffer()}else{if(W.mipmaps.length>0){L.__webglFramebuffer=[];for(let x=0;x<W.mipmaps.length;x++)L.__webglFramebuffer[x]=z.createFramebuffer()}else L.__webglFramebuffer=z.createFramebuffer();if(Wz)for(let x=0,p=m.length;x<p;x++){const Qz=$.get(m[x]);if(Qz.__webglTexture===void 0){Qz.__webglTexture=z.createTexture();U.memory.textures++}}if(N.samples>0&&uz(N)===!1){L.__webglMultisampledFramebuffer=z.createFramebuffer();L.__webglColorRenderbuffer=[];J.bindFramebuffer(z.FRAMEBUFFER,L.__webglMultisampledFramebuffer);for(let x=0;x<m.length;x++){const p=m[x];L.__webglColorRenderbuffer[x]=z.createRenderbuffer();z.bindRenderbuffer(z.RENDERBUFFER,L.__webglColorRenderbuffer[x]);const Qz=G.convert(p.format,p.colorSpace),Y=G.convert(p.type),u=v(p.internalFormat,Qz,Y,p.normalized,p.colorSpace,N.isXRRenderTarget===!0),b=Dz(N);z.renderbufferStorageMultisample(z.RENDERBUFFER,b,u,N.width,N.height);z.framebufferRenderbuffer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+x,z.RENDERBUFFER,L.__webglColorRenderbuffer[x])}z.bindRenderbuffer(z.RENDERBUFFER,null);if(N.depthBuffer){L.__webglDepthRenderbuffer=z.createRenderbuffer();JJ(L.__webglDepthRenderbuffer,N,!0)}J.bindFramebuffer(z.FRAMEBUFFER,null)}}if(zz){J.bindTexture(z.TEXTURE_CUBE_MAP,i.__webglTexture);gz(z.TEXTURE_CUBE_MAP,W);for(let x=0;x<6;x++)if(W.mipmaps.length>0)for(let p=0;p<W.mipmaps.length;p++)oz(L.__webglFramebuffer[x][p],N,W,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+x,p);else oz(L.__webglFramebuffer[x],N,W,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+x,0);if(P(W))I(z.TEXTURE_CUBE_MAP);else if(W.mipmaps.length>0)z.texParameteri(z.TEXTURE_CUBE_MAP,z.TEXTURE_MAX_LEVEL,W.mipmaps.length-1);J.unbindTexture()}else if(Wz){for(let x=0,p=m.length;x<p;x++){const Qz=m[x],Y=$.get(Qz);let u=z.TEXTURE_2D;if(N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)u=N.isWebGL3DRenderTarget?z.TEXTURE_3D:z.TEXTURE_2D_ARRAY;J.bindTexture(u,Y.__webglTexture);gz(u,Qz);oz(L.__webglFramebuffer,N,Qz,z.COLOR_ATTACHMENT0+x,u,0);if(P(Qz))I(u)}J.unbindTexture()}else{let x=z.TEXTURE_2D;if(N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)x=N.isWebGL3DRenderTarget?z.TEXTURE_3D:z.TEXTURE_2D_ARRAY;J.bindTexture(x,i.__webglTexture);gz(x,W);if(W.mipmaps.length>0)for(let p=0;p<W.mipmaps.length;p++)oz(L.__webglFramebuffer[p],N,W,z.COLOR_ATTACHMENT0,x,p);else oz(L.__webglFramebuffer,N,W,z.COLOR_ATTACHMENT0,x,0);if(P(W))I(x);else if(W.mipmaps.length>0)z.texParameteri(x,z.TEXTURE_MAX_LEVEL,W.mipmaps.length-1);J.unbindTexture()}if(N.depthBuffer)GJ(N)}function UJ(N){const W=N.textures;for(let L=0,i=W.length;L<i;L++){const m=W[L];if(P(m)&&m.mipmapsAutoUpdate===!0){const zz=O(N),Wz=$.get(m).__webglTexture;J.bindTexture(zz,Wz);I(zz);J.unbindTexture()}}}const _z=[];function tz(N){if(N.samples>0){if(uz(N)===!1){const{textures:W,width:L,height:i}=N;let m=z.COLOR_BUFFER_BIT;const zz=N.stencilBuffer?z.DEPTH_STENCIL_ATTACHMENT:z.DEPTH_ATTACHMENT,Wz=$.get(N),x=W.length>1;if(x)for(let Qz=0;Qz<W.length;Qz++){J.bindFramebuffer(z.FRAMEBUFFER,Wz.__webglMultisampledFramebuffer);z.framebufferRenderbuffer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+Qz,z.RENDERBUFFER,null);J.bindFramebuffer(z.FRAMEBUFFER,Wz.__webglFramebuffer);z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0+Qz,z.TEXTURE_2D,null,0)}J.bindFramebuffer(z.READ_FRAMEBUFFER,Wz.__webglMultisampledFramebuffer);if(N.texture.mipmaps.length>0)J.bindFramebuffer(z.DRAW_FRAMEBUFFER,Wz.__webglFramebuffer[0]);else J.bindFramebuffer(z.DRAW_FRAMEBUFFER,Wz.__webglFramebuffer);for(let Qz=0;Qz<W.length;Qz++){if(N.resolveDepthBuffer){if(N.depthBuffer)m|=z.DEPTH_BUFFER_BIT;if(N.stencilBuffer&&N.resolveStencilBuffer)m|=z.STENCIL_BUFFER_BIT}if(x){z.framebufferRenderbuffer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.RENDERBUFFER,Wz.__webglColorRenderbuffer[Qz]);const Y=$.get(W[Qz]).__webglTexture;z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Y,0)}z.blitFramebuffer(0,0,L,i,0,0,L,i,m,z.NEAREST);if(d===!0){_z.length=0;_z.push(z.COLOR_ATTACHMENT0+Qz);if(N.depthBuffer&&N.storeMultisampledDepthBuffer===!1)_z.push(zz);z.invalidateFramebuffer(z.READ_FRAMEBUFFER,_z)}}J.bindFramebuffer(z.READ_FRAMEBUFFER,null);J.bindFramebuffer(z.DRAW_FRAMEBUFFER,null);if(x)for(let Qz=0;Qz<W.length;Qz++){J.bindFramebuffer(z.FRAMEBUFFER,Wz.__webglMultisampledFramebuffer);z.framebufferRenderbuffer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+Qz,z.RENDERBUFFER,Wz.__webglColorRenderbuffer[Qz]);const Y=$.get(W[Qz]).__webglTexture;J.bindFramebuffer(z.FRAMEBUFFER,Wz.__webglFramebuffer);z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0+Qz,z.TEXTURE_2D,Y,0)}J.bindFramebuffer(z.DRAW_FRAMEBUFFER,Wz.__webglMultisampledFramebuffer)}else if(N.depthBuffer&&N.storeMultisampledDepthBuffer===!1&&d){const W=N.stencilBuffer?z.DEPTH_STENCIL_ATTACHMENT:z.DEPTH_ATTACHMENT;z.invalidateFramebuffer(z.DRAW_FRAMEBUFFER,[W])}}}function Dz(N){return Math.min(Z.maxSamples,N.samples)}function uz(N){const W=$.get(N);return N.samples>0&&Q.has("WEBGL_multisampled_render_to_texture")===!0&&W.__useRenderToTexture!==!1}function Lz(N){const W=U.render.frame;if(g.get(N)!==W){g.set(N,W);N.update()}}function Cz(N,W){const{colorSpace:L,format:i,type:m}=N;if(N.isCompressedTexture===!0||N.isVideoTexture===!0)return W;if(L!==LinearSRGBColorSpace&&L!==NoColorSpace)if(ColorManagement.getTransfer(L)===SRGBTransfer){if(i!==RGBAFormat||m!==UnsignedByteType)warn("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.")}else error("WebGLTextures: Unsupported texture color space:",L);return W}function QJ(N){if(typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement){C.width=N.naturalWidth||N.width;C.height=N.naturalHeight||N.height}else if(typeof VideoFrame<"u"&&N instanceof VideoFrame){C.width=N.displayWidth;C.height=N.displayHeight}else{C.width=N.width;C.height=N.height}return C}this.allocateTextureUnit=c;this.resetTextureUnits=t;this.getTextureUnits=Gz;this.setTextureUnits=Mz;this.setTexture2D=Xz;this.setTexture2DArray=yz;this.setTexture3D=wz;this.setTextureCube=Az;this.rebindTextures=ZJ;this.setupRenderTarget=A;this.updateRenderTargetMipmap=UJ;this.updateMultisampleRenderTarget=tz;this.setupDepthRenderbuffer=GJ;this.setupFrameBufferTexture=oz;this.useMultisampledRTT=uz;this.dispose=s}function WebGLUtils(z,Q){function J($,Z=NoColorSpace){let G;const U=ColorManagement.getTransfer(Z);if($===UnsignedByteType)return z.UNSIGNED_BYTE;if($===UnsignedShort4444Type)return z.UNSIGNED_SHORT_4_4_4_4;if($===UnsignedShort5551Type)return z.UNSIGNED_SHORT_5_5_5_1;if($===UnsignedInt5999Type)return z.UNSIGNED_INT_5_9_9_9_REV;if($===UnsignedInt101111Type)return z.UNSIGNED_INT_10F_11F_11F_REV;if($===ByteType)return z.BYTE;if($===ShortType)return z.SHORT;if($===UnsignedShortType)return z.UNSIGNED_SHORT;if($===IntType)return z.INT;if($===UnsignedIntType)return z.UNSIGNED_INT;if($===FloatType)return z.FLOAT;if($===HalfFloatType)return z.HALF_FLOAT;if($===AlphaFormat)return z.ALPHA;if($===RGBFormat)return z.RGB;if($===RGBAFormat)return z.RGBA;if($===DepthFormat)return z.DEPTH_COMPONENT;if($===DepthStencilFormat)return z.DEPTH_STENCIL;if($===RedFormat)return z.RED;if($===RedIntegerFormat)return z.RED_INTEGER;if($===RGFormat)return z.RG;if($===RGIntegerFormat)return z.RG_INTEGER;if($===RGBAIntegerFormat)return z.RGBA_INTEGER;if($===RGB_S3TC_DXT1_Format||$===RGBA_S3TC_DXT1_Format||$===RGBA_S3TC_DXT3_Format||$===RGBA_S3TC_DXT5_Format)if(U===SRGBTransfer){G=Q.get("WEBGL_compressed_texture_s3tc_srgb");if(G!==null){if($===RGB_S3TC_DXT1_Format)return G.COMPRESSED_SRGB_S3TC_DXT1_EXT;if($===RGBA_S3TC_DXT1_Format)return G.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if($===RGBA_S3TC_DXT3_Format)return G.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if($===RGBA_S3TC_DXT5_Format)return G.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else{G=Q.get("WEBGL_compressed_texture_s3tc");if(G!==null){if($===RGB_S3TC_DXT1_Format)return G.COMPRESSED_RGB_S3TC_DXT1_EXT;if($===RGBA_S3TC_DXT1_Format)return G.COMPRESSED_RGBA_S3TC_DXT1_EXT;if($===RGBA_S3TC_DXT3_Format)return G.COMPRESSED_RGBA_S3TC_DXT3_EXT;if($===RGBA_S3TC_DXT5_Format)return G.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if($===RGB_PVRTC_4BPPV1_Format||$===RGB_PVRTC_2BPPV1_Format||$===RGBA_PVRTC_4BPPV1_Format||$===RGBA_PVRTC_2BPPV1_Format){G=Q.get("WEBGL_compressed_texture_pvrtc");if(G!==null){if($===RGB_PVRTC_4BPPV1_Format)return G.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if($===RGB_PVRTC_2BPPV1_Format)return G.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if($===RGBA_PVRTC_4BPPV1_Format)return G.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if($===RGBA_PVRTC_2BPPV1_Format)return G.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if($===RGB_ETC1_Format||$===RGB_ETC2_Format||$===RGBA_ETC2_EAC_Format||$===R11_EAC_Format||$===SIGNED_R11_EAC_Format||$===RG11_EAC_Format||$===SIGNED_RG11_EAC_Format){G=Q.get("WEBGL_compressed_texture_etc");if(G!==null){if($===RGB_ETC1_Format||$===RGB_ETC2_Format)return U===SRGBTransfer?G.COMPRESSED_SRGB8_ETC2:G.COMPRESSED_RGB8_ETC2;if($===RGBA_ETC2_EAC_Format)return U===SRGBTransfer?G.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:G.COMPRESSED_RGBA8_ETC2_EAC;if($===R11_EAC_Format)return G.COMPRESSED_R11_EAC;if($===SIGNED_R11_EAC_Format)return G.COMPRESSED_SIGNED_R11_EAC;if($===RG11_EAC_Format)return G.COMPRESSED_RG11_EAC;if($===SIGNED_RG11_EAC_Format)return G.COMPRESSED_SIGNED_RG11_EAC}else return null}if($===RGBA_ASTC_4x4_Format||$===RGBA_ASTC_5x4_Format||$===RGBA_ASTC_5x5_Format||$===RGBA_ASTC_6x5_Format||$===RGBA_ASTC_6x6_Format||$===RGBA_ASTC_8x5_Format||$===RGBA_ASTC_8x6_Format||$===RGBA_ASTC_8x8_Format||$===RGBA_ASTC_10x5_Format||$===RGBA_ASTC_10x6_Format||$===RGBA_ASTC_10x8_Format||$===RGBA_ASTC_10x10_Format||$===RGBA_ASTC_12x10_Format||$===RGBA_ASTC_12x12_Format){G=Q.get("WEBGL_compressed_texture_astc");if(G!==null){if($===RGBA_ASTC_4x4_Format)return U===SRGBTransfer?G.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:G.COMPRESSED_RGBA_ASTC_4x4_KHR;if($===RGBA_ASTC_5x4_Format)return U===SRGBTransfer?G.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:G.COMPRESSED_RGBA_ASTC_5x4_KHR;if($===RGBA_ASTC_5x5_Format)return U===SRGBTransfer?G.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:G.COMPRESSED_RGBA_ASTC_5x5_KHR;if($===RGBA_ASTC_6x5_Format)return U===SRGBTransfer?G.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:G.COMPRESSED_RGBA_ASTC_6x5_KHR;if($===RGBA_ASTC_6x6_Format)return U===SRGBTransfer?G.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:G.COMPRESSED_RGBA_ASTC_6x6_KHR;if($===RGBA_ASTC_8x5_Format)return U===SRGBTransfer?G.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:G.COMPRESSED_RGBA_ASTC_8x5_KHR;if($===RGBA_ASTC_8x6_Format)return U===SRGBTransfer?G.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:G.COMPRESSED_RGBA_ASTC_8x6_KHR;if($===RGBA_ASTC_8x8_Format)return U===SRGBTransfer?G.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:G.COMPRESSED_RGBA_ASTC_8x8_KHR;if($===RGBA_ASTC_10x5_Format)return U===SRGBTransfer?G.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:G.COMPRESSED_RGBA_ASTC_10x5_KHR;if($===RGBA_ASTC_10x6_Format)return U===SRGBTransfer?G.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:G.COMPRESSED_RGBA_ASTC_10x6_KHR;if($===RGBA_ASTC_10x8_Format)return U===SRGBTransfer?G.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:G.COMPRESSED_RGBA_ASTC_10x8_KHR;if($===RGBA_ASTC_10x10_Format)return U===SRGBTransfer?G.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:G.COMPRESSED_RGBA_ASTC_10x10_KHR;if($===RGBA_ASTC_12x10_Format)return U===SRGBTransfer?G.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:G.COMPRESSED_RGBA_ASTC_12x10_KHR;if($===RGBA_ASTC_12x12_Format)return U===SRGBTransfer?G.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:G.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if($===RGBA_BPTC_Format||$===RGB_BPTC_SIGNED_Format||$===RGB_BPTC_UNSIGNED_Format){G=Q.get("EXT_texture_compression_bptc");if(G!==null){if($===RGBA_BPTC_Format)return U===SRGBTransfer?G.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:G.COMPRESSED_RGBA_BPTC_UNORM_EXT;if($===RGB_BPTC_SIGNED_Format)return G.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if($===RGB_BPTC_UNSIGNED_Format)return G.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if($===RED_RGTC1_Format||$===SIGNED_RED_RGTC1_Format||$===RED_GREEN_RGTC2_Format||$===SIGNED_RED_GREEN_RGTC2_Format){G=Q.get("EXT_texture_compression_rgtc");if(G!==null){if($===RED_RGTC1_Format)return G.COMPRESSED_RED_RGTC1_EXT;if($===SIGNED_RED_RGTC1_Format)return G.COMPRESSED_SIGNED_RED_RGTC1_EXT;if($===RED_GREEN_RGTC2_Format)return G.COMPRESSED_RED_GREEN_RGTC2_EXT;if($===SIGNED_RED_GREEN_RGTC2_Format)return G.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}if($===UnsignedInt248Type)return z.UNSIGNED_INT_24_8;return z[$]!==void 0?z[$]:null}return{convert:J}}const M6=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,L6=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class hQ{constructor(){this.texture=null;this.mesh=null;this.depthNear=0;this.depthFar=0}init(z,Q){if(this.texture===null){const J=new ExternalTexture(z.texture);if(z.depthNear!==Q.depthNear||z.depthFar!==Q.depthFar){this.depthNear=z.depthNear;this.depthFar=z.depthFar}this.texture=J}}getMesh(z){if(this.texture!==null){if(this.mesh===null){const Q=z.cameras[0].viewport,J=new ShaderMaterial({vertexShader:M6,fragmentShader:L6,uniforms:{depthColor:{value:this.texture},depthWidth:{value:Q.z},depthHeight:{value:Q.w}}});this.mesh=new Mesh(new PlaneGeometry(20,20),J)}}return this.mesh}reset(){this.texture=null;this.mesh=null}getDepthTexture(){return this.texture}}class jQ extends EventDispatcher{constructor(z,Q){super();const J=this;let $=null,Z=1,G=null,U="local-floor",k=1,d=null,C=null,g=null,h=null,E=null,M=null;const S=typeof XRWebGLBinding<"u",_=new hQ,D={},B=Q.getContextAttributes();let X=null,P=null;const I=[],O=[],v=new Vector2;let q=null,V=null;const T=new PerspectiveCamera;T.viewport=new Vector4;const o=new PerspectiveCamera;o.viewport=new Vector4;const R=[T,o],l=new ArrayCamera;let Bz=null,F=null;this.cameraAutoUpdate=!0;this.enabled=!1;this.isPresenting=!1;this.getController=function(c){let Jz=I[c];if(Jz===void 0){Jz=new WebXRController;I[c]=Jz}return Jz.getTargetRaySpace()};this.getControllerGrip=function(c){let Jz=I[c];if(Jz===void 0){Jz=new WebXRController;I[c]=Jz}return Jz.getGripSpace()};this.getHand=function(c){let Jz=I[c];if(Jz===void 0){Jz=new WebXRController;I[c]=Jz}return Jz.getHandSpace()};function s(c){const Jz=O.indexOf(c.inputSource);if(Jz===-1)return;const Xz=I[Jz];if(Xz!==void 0){Xz.update(c.inputSource,c.frame,d||G);Xz.dispatchEvent({type:c.type,data:c.inputSource})}}function a(){$.removeEventListener("select",s);$.removeEventListener("selectstart",s);$.removeEventListener("selectend",s);$.removeEventListener("squeeze",s);$.removeEventListener("squeezestart",s);$.removeEventListener("squeezeend",s);$.removeEventListener("end",a);$.removeEventListener("inputsourceschange",j);for(let c=0;c<I.length;c++){const Jz=O[c];if(Jz===null)continue;O[c]=null;I[c].disconnect(Jz)}Bz=null;F=null;_.reset();for(const c in D)delete D[c];z.setRenderTarget(X);E=null;h=null;g=null;$=null;P=null;Mz.stop();J.isPresenting=!1;z.setPixelRatio(q);z.setSize(v.width,v.height,!1);if(V!==null){const c=V.camera;c.fov=V.fov;c.zoom=V.zoom;c.updateProjectionMatrix();V=null}J.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(c){Z=c;if(J.isPresenting===!0)warn("WebXRManager: Cannot change framebuffer scale while presenting.")};this.setReferenceSpaceType=function(c){U=c;if(J.isPresenting===!0)warn("WebXRManager: Cannot change reference space type while presenting.")};this.getReferenceSpace=function(){return d||G};this.setReferenceSpace=function(c){d=c};this.getBaseLayer=function(){return h!==null?h:E};this.getBinding=function(){if(g===null&&S)g=new XRWebGLBinding($,Q);return g};this.getFrame=function(){return M};this.getSession=function(){return $};this.setSession=async function(c){$=c;if($!==null){X=z.getRenderTarget();$.addEventListener("select",s);$.addEventListener("selectstart",s);$.addEventListener("selectend",s);$.addEventListener("squeeze",s);$.addEventListener("squeezestart",s);$.addEventListener("squeezeend",s);$.addEventListener("end",a);$.addEventListener("inputsourceschange",j);if(B.xrCompatible!==!0)await Q.makeXRCompatible();q=z.getPixelRatio();z.getSize(v);if(!(S&&("createProjectionLayer"in XRWebGLBinding.prototype))){const Xz={antialias:B.antialias,alpha:!0,depth:B.depth,stencil:B.stencil,framebufferScaleFactor:Z};E=new XRWebGLLayer($,Q,Xz);$.updateRenderState({baseLayer:E});z.setPixelRatio(1);z.setSize(E.framebufferWidth,E.framebufferHeight,!1);P=new WebGLRenderTarget(E.framebufferWidth,E.framebufferHeight,{format:RGBAFormat,type:UnsignedByteType,colorSpace:z.outputColorSpace,stencilBuffer:B.stencil,resolveDepthBuffer:E.ignoreDepthValues===!1,resolveStencilBuffer:E.ignoreDepthValues===!1,storeMultisampledDepthBuffer:E.ignoreDepthValues===!1,storeMultisampledStencilBuffer:E.ignoreDepthValues===!1})}else{let Xz=null,yz=null,wz=null;if(B.depth){wz=B.stencil?Q.DEPTH24_STENCIL8:Q.DEPTH_COMPONENT24;Xz=B.stencil?DepthStencilFormat:DepthFormat;yz=B.stencil?UnsignedInt248Type:UnsignedIntType}const Az={colorFormat:Q.RGBA8,depthFormat:wz,scaleFactor:Z};g=this.getBinding();h=g.createProjectionLayer(Az);$.updateRenderState({layers:[h]});z.setPixelRatio(1);z.setSize(h.textureWidth,h.textureHeight,!1);P=new WebGLRenderTarget(h.textureWidth,h.textureHeight,{format:RGBAFormat,type:UnsignedByteType,depthTexture:new DepthTexture(h.textureWidth,h.textureHeight,yz,void 0,void 0,void 0,void 0,void 0,void 0,Xz),stencilBuffer:B.stencil,colorSpace:z.outputColorSpace,samples:B.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}P.isXRRenderTarget=!0;this.setFoveation(k);d=null;G=await $.requestReferenceSpace(U);Mz.setContext($);Mz.start();J.isPresenting=!0;J.dispatchEvent({type:"sessionstart"})}};this.getEnvironmentBlendMode=function(){if($!==null)return $.environmentBlendMode};this.getDepthTexture=function(){return _.getDepthTexture()};function j(c){for(let Jz=0;Jz<c.removed.length;Jz++){const Xz=c.removed[Jz],yz=O.indexOf(Xz);if(yz>=0){O[yz]=null;I[yz].disconnect(Xz)}}for(let Jz=0;Jz<c.added.length;Jz++){const Xz=c.added[Jz];let yz=O.indexOf(Xz);if(yz===-1){for(let Az=0;Az<I.length;Az++)if(Az>=O.length){O.push(Xz);yz=Az;break}else if(O[Az]===null){O[Az]=Xz;yz=Az;break}if(yz===-1)break}const wz=I[yz];if(wz)wz.connect(Xz)}}function Iz(c,Jz){if(Jz===null)c.matrixWorld.copy(c.matrix);else c.matrixWorld.multiplyMatrices(Jz.matrixWorld,c.matrix);c.matrixWorldInverse.copy(c.matrixWorld).invert()}this.updateCamera=function(c){if($===null)return;let{near:Jz,far:Xz}=c;if(_.texture!==null){if(_.depthNear>0)Jz=_.depthNear;if(_.depthFar>0)Xz=_.depthFar}l.near=o.near=T.near=Jz;l.far=o.far=T.far=Xz;if(Bz!==l.near||F!==l.far){$.updateRenderState({depthNear:l.near,depthFar:l.far});Bz=l.near;F=l.far}l.layers.mask=c.layers.mask|6;T.layers.mask=l.layers.mask&-5;o.layers.mask=l.layers.mask&-3;const yz=c.parent,wz=l.cameras;Iz(l,yz);for(let Az=0;Az<wz.length;Az++)Iz(wz[Az],yz);l.projectionMatrix.copy(T.projectionMatrix);l.projectionMatrixInverse.copy(T.projectionMatrixInverse);if(V===null&&c.isPerspectiveCamera)V={camera:c,fov:c.fov,zoom:c.zoom};n(c,l,yz)};function n(c,Jz,Xz){if(Xz===null)c.matrix.copy(Jz.matrixWorld);else{c.matrix.copy(Xz.matrixWorld);c.matrix.invert();c.matrix.multiply(Jz.matrixWorld)}c.matrix.decompose(c.position,c.quaternion,c.scale);c.updateMatrixWorld(!0);c.projectionMatrix.copy(Jz.projectionMatrix);c.projectionMatrixInverse.copy(Jz.projectionMatrixInverse);if(c.isPerspectiveCamera){c.fov=mQ*2*Math.atan(1/c.projectionMatrix.elements[5]);c.zoom=1}}this.getCamera=function(){return l};this.getFoveation=function(){if(h===null&&E===null)return;return k};this.setFoveation=function(c){k=c;if(h!==null)h.fixedFoveation=c;if(E!==null&&E.fixedFoveation!==void 0)E.fixedFoveation=c};this.hasDepthSensing=function(){return _.texture!==null};this.getDepthSensingMesh=function(){return _.getMesh(l)};this.getCameraTexture=function(c){return D[c]};let t=null;function Gz(c,Jz){C=Jz.getViewerPose(d||G);M=Jz;if(C!==null){const Xz=C.views;if(E!==null){z.setRenderTargetFramebuffer(P,E.framebuffer);z.setRenderTarget(P)}let yz=!1;if(Xz.length!==l.cameras.length){l.cameras.length=0;yz=!0}for(let fz=0;fz<Xz.length;fz++){const Pz=Xz[fz];let gz=null;if(E!==null)gz=E.getViewport(Pz);else{const cz=g.getViewSubImage(h,Pz);gz=cz.viewport;if(fz===0){z.setRenderTargetTextures(P,cz.colorTexture,cz.depthStencilTexture);z.setRenderTarget(P)}}let hz=R[fz];if(hz===void 0){hz=new PerspectiveCamera;hz.layers.enable(fz);hz.viewport=new Vector4;R[fz]=hz}hz.matrix.fromArray(Pz.transform.matrix);hz.matrix.decompose(hz.position,hz.quaternion,hz.scale);hz.projectionMatrix.fromArray(Pz.projectionMatrix);hz.projectionMatrixInverse.copy(hz.projectionMatrix).invert();hz.viewport.set(gz.x,gz.y,gz.width,gz.height);if(fz===0){l.matrix.copy(hz.matrix);l.matrix.decompose(l.position,l.quaternion,l.scale)}if(yz===!0)l.cameras.push(hz)}const wz=$.enabledFeatures;if(wz&&wz.includes("depth-sensing")&&$.depthUsage=="gpu-optimized"&&S){g=J.getBinding();const fz=g.getDepthInformation(Xz[0]);if(fz&&fz.isValid&&fz.texture)_.init(fz,$.renderState)}if(wz&&wz.includes("camera-access")&&S){z.state.unbindTexture();g=J.getBinding();for(let fz=0;fz<Xz.length;fz++){const Pz=Xz[fz].camera;if(Pz){let gz=D[Pz];if(!gz){gz=new ExternalTexture;D[Pz]=gz}const hz=g.getCameraImage(Pz);gz.sourceTexture=hz}}}}for(let Xz=0;Xz<I.length;Xz++){const yz=O[Xz],wz=I[Xz];if(yz!==null&&wz!==void 0)wz.update(yz,Jz,d||G)}if(t)t(c,Jz);if(Jz.detectedPlanes)J.dispatchEvent({type:"planesdetected",data:Jz});M=null}const Mz=new tJ;Mz.setAnimationLoop(Gz);this.setAnimationLoop=function(c){t=c};this.dispose=function(){}}}const y6=new Matrix4,SQ=new Matrix3;SQ.set(-1,0,0,0,1,0,0,0,1);function w6(z,Q){function J(D,B){if(D.matrixAutoUpdate===!0)D.updateMatrix();B.value.copy(D.matrix)}function $(D,B){B.color.getRGB(D.fogColor.value,iJ(z));if(B.isFog){D.fogNear.value=B.near;D.fogFar.value=B.far}else if(B.isFogExp2)D.fogDensity.value=B.density}function Z(D,B,X,P,I){if(B.isNodeMaterial)B.uniformsNeedUpdate=!1;else if(B.isMeshBasicMaterial)G(D,B);else if(B.isMeshLambertMaterial){G(D,B);if(B.envMap)D.envMapIntensity.value=B.envMapIntensity}else if(B.isMeshToonMaterial){G(D,B);h(D,B)}else if(B.isMeshPhongMaterial){G(D,B);g(D,B);if(B.envMap)D.envMapIntensity.value=B.envMapIntensity}else if(B.isMeshStandardMaterial){G(D,B);E(D,B);if(B.isMeshPhysicalMaterial)M(D,B,I)}else if(B.isMeshMatcapMaterial){G(D,B);S(D,B)}else if(B.isMeshDepthMaterial)G(D,B);else if(B.isMeshDistanceMaterial){G(D,B);_(D,B)}else if(B.isMeshNormalMaterial)G(D,B);else if(B.isLineBasicMaterial){U(D,B);if(B.isLineDashedMaterial)k(D,B)}else if(B.isPointsMaterial)d(D,B,X,P);else if(B.isSpriteMaterial)C(D,B);else if(B.isShadowMaterial){D.color.value.copy(B.color);D.opacity.value=B.opacity}else if(B.isShaderMaterial)B.uniformsNeedUpdate=!1}function G(D,B){D.opacity.value=B.opacity;if(B.color)D.diffuse.value.copy(B.color);if(B.emissive)D.emissive.value.copy(B.emissive).multiplyScalar(B.emissiveIntensity);if(B.map){D.map.value=B.map;J(B.map,D.mapTransform)}if(B.alphaMap){D.alphaMap.value=B.alphaMap;J(B.alphaMap,D.alphaMapTransform)}if(B.bumpMap){D.bumpMap.value=B.bumpMap;J(B.bumpMap,D.bumpMapTransform);D.bumpScale.value=B.bumpScale;if(B.side===BackSide)D.bumpScale.value*=-1}if(B.normalMap){D.normalMap.value=B.normalMap;J(B.normalMap,D.normalMapTransform);D.normalScale.value.copy(B.normalScale);if(B.side===BackSide)D.normalScale.value.negate()}if(B.displacementMap){D.displacementMap.value=B.displacementMap;J(B.displacementMap,D.displacementMapTransform);D.displacementScale.value=B.displacementScale;D.displacementBias.value=B.displacementBias}if(B.emissiveMap){D.emissiveMap.value=B.emissiveMap;J(B.emissiveMap,D.emissiveMapTransform)}if(B.specularMap){D.specularMap.value=B.specularMap;J(B.specularMap,D.specularMapTransform)}if(B.alphaTest>0)D.alphaTest.value=B.alphaTest;const X=Q.get(B),P=X.envMap,I=X.envMapRotation;if(P){D.envMap.value=P;D.envMapRotation.value.setFromMatrix4(y6.makeRotationFromEuler(I)).transpose();if(P.isCubeTexture&&P.isRenderTargetTexture===!1)D.envMapRotation.value.premultiply(SQ);D.reflectivity.value=B.reflectivity;D.ior.value=B.ior;D.refractionRatio.value=B.refractionRatio}if(B.lightMap){D.lightMap.value=B.lightMap;D.lightMapIntensity.value=B.lightMapIntensity;J(B.lightMap,D.lightMapTransform)}if(B.aoMap){D.aoMap.value=B.aoMap;D.aoMapIntensity.value=B.aoMapIntensity;J(B.aoMap,D.aoMapTransform)}}function U(D,B){D.diffuse.value.copy(B.color);D.opacity.value=B.opacity;if(B.map){D.map.value=B.map;J(B.map,D.mapTransform)}}function k(D,B){D.dashSize.value=B.dashSize;D.totalSize.value=B.dashSize+B.gapSize;D.scale.value=B.scale}function d(D,B,X,P){D.diffuse.value.copy(B.color);D.opacity.value=B.opacity;D.size.value=B.size*X;D.scale.value=P*0.5;if(B.map){D.map.value=B.map;J(B.map,D.uvTransform)}if(B.alphaMap){D.alphaMap.value=B.alphaMap;J(B.alphaMap,D.alphaMapTransform)}if(B.alphaTest>0)D.alphaTest.value=B.alphaTest}function C(D,B){D.diffuse.value.copy(B.color);D.opacity.value=B.opacity;D.rotation.value=B.rotation;if(B.map){D.map.value=B.map;J(B.map,D.mapTransform)}if(B.alphaMap){D.alphaMap.value=B.alphaMap;J(B.alphaMap,D.alphaMapTransform)}if(B.alphaTest>0)D.alphaTest.value=B.alphaTest}function g(D,B){D.specular.value.copy(B.specular);D.shininess.value=Math.max(B.shininess,0.0001)}function h(D,B){if(B.gradientMap)D.gradientMap.value=B.gradientMap}function E(D,B){D.metalness.value=B.metalness;if(B.metalnessMap){D.metalnessMap.value=B.metalnessMap;J(B.metalnessMap,D.metalnessMapTransform)}D.roughness.value=B.roughness;if(B.roughnessMap){D.roughnessMap.value=B.roughnessMap;J(B.roughnessMap,D.roughnessMapTransform)}if(B.envMap)D.envMapIntensity.value=B.envMapIntensity}function M(D,B,X){D.ior.value=B.ior;if(B.diffuseRoughness>0){D.diffuseRoughness.value=B.diffuseRoughness;if(B.diffuseRoughnessMap){D.diffuseRoughnessMap.value=B.diffuseRoughnessMap;J(B.diffuseRoughnessMap,D.diffuseRoughnessMapTransform)}}if(B.sheen>0){D.sheenColor.value.copy(B.sheenColor).multiplyScalar(B.sheen);D.sheenRoughness.value=B.sheenRoughness;if(B.sheenColorMap){D.sheenColorMap.value=B.sheenColorMap;J(B.sheenColorMap,D.sheenColorMapTransform)}if(B.sheenRoughnessMap){D.sheenRoughnessMap.value=B.sheenRoughnessMap;J(B.sheenRoughnessMap,D.sheenRoughnessMapTransform)}}if(B.clearcoat>0){D.clearcoat.value=B.clearcoat;D.clearcoatRoughness.value=B.clearcoatRoughness;if(B.clearcoatMap){D.clearcoatMap.value=B.clearcoatMap;J(B.clearcoatMap,D.clearcoatMapTransform)}if(B.clearcoatRoughnessMap){D.clearcoatRoughnessMap.value=B.clearcoatRoughnessMap;J(B.clearcoatRoughnessMap,D.clearcoatRoughnessMapTransform)}if(B.clearcoatNormalMap){D.clearcoatNormalMap.value=B.clearcoatNormalMap;J(B.clearcoatNormalMap,D.clearcoatNormalMapTransform);D.clearcoatNormalScale.value.copy(B.clearcoatNormalScale);if(B.side===BackSide)D.clearcoatNormalScale.value.negate()}}if(B.dispersion>0)D.dispersion.value=B.dispersion;if(B.retroreflectivity>0)D.retroreflectivity.value=B.retroreflectivity;if(B.iridescence>0){D.iridescence.value=B.iridescence;D.iridescenceIOR.value=B.iridescenceIOR;D.iridescenceThicknessMinimum.value=B.iridescenceThicknessMinimum;D.iridescenceThicknessMaximum.value=B.iridescenceThicknessMaximum;if(B.iridescenceMap){D.iridescenceMap.value=B.iridescenceMap;J(B.iridescenceMap,D.iridescenceMapTransform)}if(B.iridescenceThicknessMap){D.iridescenceThicknessMap.value=B.iridescenceThicknessMap;J(B.iridescenceThicknessMap,D.iridescenceThicknessMapTransform)}}if(B.transmission>0){D.transmission.value=B.transmission;D.transmissionSamplerMap.value=X.texture;D.transmissionSamplerSize.value.set(X.width,X.height);if(B.transmissionMap){D.transmissionMap.value=B.transmissionMap;J(B.transmissionMap,D.transmissionMapTransform)}D.thickness.value=B.thickness;if(B.thicknessMap){D.thicknessMap.value=B.thicknessMap;J(B.thicknessMap,D.thicknessMapTransform)}D.attenuationDistance.value=B.attenuationDistance;D.attenuationColor.value.copy(B.attenuationColor)}if(B.anisotropy>0){D.anisotropyVector.value.set(B.anisotropy*Math.cos(B.anisotropyRotation),B.anisotropy*Math.sin(B.anisotropyRotation));if(B.anisotropyMap){D.anisotropyMap.value=B.anisotropyMap;J(B.anisotropyMap,D.anisotropyMapTransform)}}D.specularIntensity.value=B.specularIntensity;D.specularColor.value.copy(B.specularColor);if(B.specularColorMap){D.specularColorMap.value=B.specularColorMap;J(B.specularColorMap,D.specularColorMapTransform)}if(B.specularIntensityMap){D.specularIntensityMap.value=B.specularIntensityMap;J(B.specularIntensityMap,D.specularIntensityMapTransform)}}function S(D,B){if(B.matcap)D.matcap.value=B.matcap}function _(D,B){const X=Q.get(B).light;D.referencePosition.value.setFromMatrixPosition(X.matrixWorld);D.nearDistance.value=X.shadow.camera.near;D.farDistance.value=X.shadow.camera.far}return{refreshFogUniforms:$,refreshMaterialUniforms:Z}}function C6(z,Q,J,$){let Z={},G={};function U(X,P){const I=P.program;$.uniformBlockBinding(X,I,Z[X.id])}function k(X,P){let I=Z[X.id];if(I===void 0){S(X);I=d(X);Z[X.id]=I;X.addEventListener("dispose",D)}const O=P.program;$.updateUBOMapping(X,O);const v=Q.render.frame;if(G[X.id]!==v){C(X);G[X.id]=v}}function d(X){const P=z.createBuffer(),I=X.__size,O=X.usage;z.bindBuffer(z.UNIFORM_BUFFER,P);z.bufferData(z.UNIFORM_BUFFER,I,O);z.bindBuffer(z.UNIFORM_BUFFER,null);return P}function C(X){const P=Z[X.id],I=X.uniforms,O=X.__cache;z.bindBuffer(z.UNIFORM_BUFFER,P);for(let v=0,q=I.length;v<q;v++){const V=I[v];if(Array.isArray(V))for(let T=0,o=V.length;T<o;T++)g(V[T],v,T,O);else g(V,v,0,O)}z.bindBuffer(z.UNIFORM_BUFFER,null)}function g(X,P,I,O){if(E(X,P,I,O)===!0){const{__offset:v,value:q}=X;if(Array.isArray(q)){let V=0;for(let T=0;T<q.length;T++){const o=q[T],R=_(o,!0);h(o,X.__data,V);V+=R.storage/Float32Array.BYTES_PER_ELEMENT}}else h(q,X.__data,0);z.bufferSubData(z.UNIFORM_BUFFER,v,X.__data)}}function h(X,P,I){if(typeof X==="number"||typeof X==="boolean")P[I]=X;else if(X.isMatrix3){P[I]=X.elements[0];P[I+1]=X.elements[1];P[I+2]=X.elements[2];P[I+3]=0;P[I+4]=X.elements[3];P[I+5]=X.elements[4];P[I+6]=X.elements[5];P[I+7]=0;P[I+8]=X.elements[6];P[I+9]=X.elements[7];P[I+10]=X.elements[8];P[I+11]=0}else if(ArrayBuffer.isView(X))P.set(X.subarray(0,P.length-I),I);else X.toArray(P,I)}function E(X,P,I,O){const v=X.value,q=P+"_"+I;if(Array.isArray(v)){if(O[q]===void 0)O[q]=[];const V=O[q];let T=!1;for(let o=0;o<v.length;o++)if(M(v[o],V,o)===!0)T=!0;return T}return M(v,O,q)}function M(X,P,I){if(P[I]===void 0){if(typeof X==="number"||typeof X==="boolean")P[I]=X;else if(ArrayBuffer.isView(X))P[I]=X.slice();else P[I]=X.clone();return!0}else{const O=P[I];if(typeof X==="number"||typeof X==="boolean"){if(O!==X){P[I]=X;return!0}}else if(ArrayBuffer.isView(X))return!0;else if(O.equals(X)===!1){O.copy(X);return!0}}return!1}function S(X){const P=X.uniforms;let I=0;const O=16;for(let q=0,V=P.length;q<V;q++){const T=Array.isArray(P[q])?P[q]:[P[q]];for(let o=0,R=T.length;o<R;o++){const l=T[o],Bz=Array.isArray(l.value)?l.value:[l.value],F=Array.isArray(P[q])||Array.isArray(l.value);let s=I;for(let j=0,Iz=Bz.length;j<Iz;j++){const n=Bz[j],t=_(n,F),Gz=I%O,Mz=Gz%t.boundary,c=Gz+Mz;I+=Mz;if(c!==0&&O-c<t.storage)I+=O-c;if(j===0)s=I;I+=t.storage}const a=l.type==="int"?Int32Array:l.type==="uint"?Uint32Array:Float32Array;l.__data=new a((I-s)/Float32Array.BYTES_PER_ELEMENT);l.__offset=s}}const v=I%O;if(v>0)I+=O-v;X.__size=I;X.__cache={};return this}function _(X,P){const I={boundary:0,storage:0};if(typeof X==="number"||typeof X==="boolean"){I.boundary=4;I.storage=4}else if(X.isVector2){I.boundary=8;I.storage=8}else if(X.isVector3||X.isColor){I.boundary=16;I.storage=12}else if(X.isVector4){I.boundary=16;I.storage=16}else if(X.isMatrix3){I.boundary=16;I.storage=48}else if(X.isMatrix4){I.boundary=16;I.storage=64}else if(X.isTexture)warn("WebGLRenderer: Texture samplers can not be part of an uniforms group.");else if(ArrayBuffer.isView(X)){I.boundary=16;I.storage=X.byteLength}else warn("WebGLRenderer: Unsupported uniform value type.",X);if(P===!0){I.boundary=16;I.storage=Math.ceil(I.storage/16)*16}return I}function D(X){const P=X.target;P.removeEventListener("dispose",D);z.deleteBuffer(Z[P.id]);delete Z[P.id];delete G[P.id]}function B(){for(const X in Z)z.deleteBuffer(Z[X]);Z={};G={}}return{bind:U,update:k,dispose:B}}const S6=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let YJ=null;function R6(){if(YJ===null){YJ=new DataTexture(S6,16,16,RGFormat,HalfFloatType);YJ.name="DFG_LUT";YJ.minFilter=LinearFilter;YJ.magFilter=LinearFilter;YJ.wrapS=ClampToEdgeWrapping;YJ.wrapT=ClampToEdgeWrapping;YJ.generateMipmaps=!1;YJ.needsUpdate=!0}return YJ}class WebGLRenderer{constructor(z={}){const{canvas:Q=createCanvasElement(),context:J=null,depth:$=!0,stencil:Z=!1,alpha:G=!1,antialias:U=!1,premultipliedAlpha:k=!0,preserveDrawingBuffer:d=!1,powerPreference:C="default",failIfMajorPerformanceCaveat:g=!1,reversedDepthBuffer:h=!1,outputBufferType:E=UnsignedByteType}=z;this.isWebGLRenderer=!0;let M;if(J!==null){if(typeof WebGLRenderingContext<"u"&&J instanceof WebGLRenderingContext)throw Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");M=J.getContextAttributes().alpha}else M=G;const S=E,_=new Set([RGBAIntegerFormat,RGIntegerFormat,RedIntegerFormat]),D=new Set([UnsignedByteType,UnsignedIntType,UnsignedShortType,UnsignedInt248Type,UnsignedShort4444Type,UnsignedShort5551Type]),B=new Uint32Array(4),X=new Int32Array(4),P={textures:[],min:[],max:[],resolution:[]};let I=null,O=null;const v=[],q=[];let V=null;this.domElement=Q;this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null};this.autoClear=!0;this.autoClearColor=!0;this.autoClearDepth=!0;this.autoClearStencil=!0;this.sortObjects=!0;this.clippingPlanes=[];this.localClippingEnabled=!1;this.toneMapping=NoToneMapping;this.toneMappingExposure=1;this.transmissionResolutionScale=1;const T=this;let o=!1,R=null,l=null,Bz=null,F=null;this._outputColorSpace=SRGBColorSpace;let s=0,a=0,j=null,Iz=-1,n=null;const t=new Vector4,Gz=new Vector4;let Mz=null;const c=new Color(0);let Jz=0,Xz=Q.width,yz=Q.height,wz=1,Az=null,lz=null;const fz=new Vector4(0,0,Xz,yz),Pz=new Vector4(0,0,Xz,yz);let gz=!1;const hz=new Frustum,cz=new FrustumArray;let nz=!1,qJ=!1;const NJ=new Matrix4,oz=new Vector3,JJ=new Vector4,BJ={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let GJ=!1;function ZJ(){return j===null?wz:1}let A=J;function UJ(K,H){return Q.getContext(K,H)}let _z,tz,Dz,uz,Lz,Cz,QJ,N,W,L,i,m,zz,Wz,x,p,Qz,Y,u,b,r,e,qz;try{const K={alpha:!0,depth:$,stencil:Z,antialias:U,premultipliedAlpha:k,preserveDrawingBuffer:d,powerPreference:C,failIfMajorPerformanceCaveat:g};if("setAttribute"in Q)Q.setAttribute("data-engine",`three.js r${REVISION}`);Q.addEventListener("webglcontextlost",Nz,!1);Q.addEventListener("webglcontextrestored",Fz,!1);Q.addEventListener("webglcontextcreationerror",Rz,!1);if(A===null){const H="webgl2";A=UJ(H,K);if(A===null)if(UJ(H))throw Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.");else throw Error("THREE.WebGLRenderer: Error creating WebGL context.")}Oz()}catch(K){Q.removeEventListener("webglcontextlost",Nz,!1);Q.removeEventListener("webglcontextrestored",Fz,!1);Q.removeEventListener("webglcontextcreationerror",Rz,!1);error("WebGLRenderer: "+K.message);throw K}function Oz(){_z=new p2(A);_z.init();r=new WebGLUtils(A,_z);tz=new P2(A,_z,z,r);Dz=new O6(A,_z);if(tz.reversedDepthBuffer&&h)Dz.buffers.depth.setReversed(!0);l=A.createFramebuffer();Bz=A.createFramebuffer();F=A.createFramebuffer();uz=new m2(A);Lz=new B6;Cz=new F6(A,_z,Dz,Lz,tz,r,uz);QJ=new u2(T);N=new nQ(A);e=new S2(A,N);W=new g2(A,N,uz,e);L=new n2(A,W,N,e,uz);Y=new c2(A,tz,Cz);x=new v2(Lz);i=new q6(T,QJ,_z,tz,e,x);m=new w6(T,Lz);zz=new D6;Wz=new k6(_z);Qz=new C2(T,QJ,Dz,L,M,k);p=new A6(T,L,tz);qz=new C6(A,uz,tz,Dz);u=new R2(A,_z,uz);b=new l2(A,_z,uz);uz.programs=i.programs;T.capabilities=tz;T.extensions=_z;T.properties=Lz;T.renderLists=zz;T.shadowMap=p;T.state=Dz;T.info=uz}if(S!==UnsignedByteType)V=new s2(S,Q.width,Q.height,U,$,Z);const Ez=new jQ(T,A);this.xr=Ez;this.getContext=function(){return A};this.getContextAttributes=function(){return A.getContextAttributes()};this.forceContextLoss=function(){const K=_z.get("WEBGL_lose_context");if(K)K.loseContext()};this.forceContextRestore=function(){const K=_z.get("WEBGL_lose_context");if(K)K.restoreContext()};this.getPixelRatio=function(){return wz};this.setPixelRatio=function(K){if(K===void 0)return;wz=K;this.setSize(Xz,yz,!1)};this.getSize=function(K){return K.set(Xz,yz)};this.setSize=function(K,H,f=!0){if(Ez.isPresenting){warn("WebGLRenderer: Can't change size while VR device is presenting.");return}Xz=K;yz=H;Q.width=Math.floor(K*wz);Q.height=Math.floor(H*wz);if(f===!0){Q.style.width=K+"px";Q.style.height=H+"px"}if(V!==null)V.setSize(Q.width,Q.height);this.setViewport(0,0,K,H)};this.getDrawingBufferSize=function(K){return K.set(Xz*wz,yz*wz).floor()};this.setDrawingBufferSize=function(K,H,f){Xz=K;yz=H;wz=f;Q.width=Math.floor(K*f);Q.height=Math.floor(H*f);this.setViewport(0,0,K,H)};this.setEffects=function(K){if(S===UnsignedByteType){error("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(K){for(let H=0;H<K.length;H++)if(K[H].isOutputPass===!0){warn("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}V.setEffects(K||[])};this.getCurrentViewport=function(K){return K.copy(t)};this.getViewport=function(K){return K.copy(fz)};this.setViewport=function(K,H,f,y){if(K.isVector4)fz.set(K.x,K.y,K.z,K.w);else fz.set(K,H,f,y);Dz.viewport(t.copy(fz).multiplyScalar(ZJ()).round())};this.getScissor=function(K){return K.copy(Pz)};this.setScissor=function(K,H,f,y){if(K.isVector4)Pz.set(K.x,K.y,K.z,K.w);else Pz.set(K,H,f,y);Dz.scissor(Gz.copy(Pz).multiplyScalar(ZJ()).round())};this.getScissorTest=function(){return gz};this.setScissorTest=function(K){Dz.setScissorTest(gz=K)};this.setOpaqueSort=function(K){Az=K};this.setTransparentSort=function(K){lz=K};this.getClearColor=function(K){return K.copy(Qz.getClearColor())};this.setClearColor=function(){Qz.setClearColor(...arguments)};this.getClearAlpha=function(){return Qz.getClearAlpha()};this.setClearAlpha=function(){Qz.setClearAlpha(...arguments)};this.clear=function(K=!0,H=!0,f=!0){let y=0;if(K){let w=!1;if(j!==null){const Kz=j.texture.format;w=_.has(Kz)}if(w){const Kz=j.texture.type,Vz=D.has(Kz),$z=Qz.getClearColor(),Uz=Qz.getClearAlpha(),Hz=$z.r,Sz=$z.g,vz=$z.b;if(Vz){B[0]=Hz;B[1]=Sz;B[2]=vz;B[3]=Uz;A.clearBufferuiv(A.COLOR,0,B)}else{X[0]=Hz;X[1]=Sz;X[2]=vz;X[3]=Uz;A.clearBufferiv(A.COLOR,0,X)}}else y|=A.COLOR_BUFFER_BIT}if(H){y|=A.DEPTH_BUFFER_BIT;this.state.buffers.depth.setMask(!0)}if(f){y|=A.STENCIL_BUFFER_BIT;this.state.buffers.stencil.setMask(4294967295)}if(y!==0)A.clear(y)};this.clearColor=function(){this.clear(!0,!1,!1)};this.clearDepth=function(){this.clear(!1,!0,!1)};this.clearStencil=function(){this.clear(!1,!1,!0)};this.setNodesHandler=function(K){K.setRenderer(this);R=K};this.dispose=function(){Q.removeEventListener("webglcontextlost",Nz,!1);Q.removeEventListener("webglcontextrestored",Fz,!1);Q.removeEventListener("webglcontextcreationerror",Rz,!1);Qz.dispose();zz.dispose();Wz.dispose();Cz.dispose();Lz.dispose();QJ.dispose();L.dispose();W.dispose();e.dispose();qz.dispose();i.dispose();Ez.dispose();Ez.removeEventListener("sessionstart",dJ);Ez.removeEventListener("sessionend",uJ);XJ.stop()};function Nz(K){K.preventDefault();log("WebGLRenderer: Context Lost.");o=!0}function Fz(){log("WebGLRenderer: Context Restored.");o=!1;const K=uz.autoReset,H=p.enabled,f=p.autoUpdate,y=p.needsUpdate,w=p.type;Oz();uz.autoReset=K;p.enabled=H;p.autoUpdate=f;p.needsUpdate=y;p.type=w}function Rz(K){error("WebGLRenderer: A WebGL context could not be created. Reason: ",K.statusMessage)}function Zz(K){const H=K.target;H.removeEventListener("dispose",Zz);bz(H)}function bz(K){rz(K);Lz.remove(K)}function rz(K){const H=Lz.get(K).programs;if(H!==void 0){H.forEach(function(f){i.releaseProgram(f)});if(K.isShaderMaterial)i.releaseShaderCache(K)}}this.renderBufferDirect=function(K,H,f,y,w,Kz){if(H===null)H=BJ;const Vz=w.isMesh&&w.matrixWorld.determinantAffine()<0,$z=bQ(K,H,f,y,w);Dz.setMaterial(y,Vz);let Uz=f.index,Hz=1;if(y.wireframe===!0){Uz=W.getWireframeAttribute(f);if(Uz===void 0)return;Hz=2}const Sz=f.drawRange,vz=f.attributes.position;let Yz=Sz.start*Hz,Tz=(Sz.start+Sz.count)*Hz;if(Kz!==null){Yz=Math.max(Yz,Kz.start*Hz);Tz=Math.min(Tz,(Kz.start+Kz.count)*Hz)}if(Uz!==null){Yz=Math.max(Yz,0);Tz=Math.min(Tz,Uz.count)}else if(vz!==void 0&&vz!==null){Yz=Math.max(Yz,0);Tz=Math.min(Tz,vz.count)}const sz=Tz-Yz;if(sz<0||sz===1/0)return;e.setup(w,y,$z,f,Uz);let pz,dz=u;if(Uz!==null){pz=N.get(Uz);dz=b;dz.setIndex(pz)}if(w.isMesh)if(y.wireframe===!0){Dz.setLineWidth(y.wireframeLinewidth*ZJ());dz.setMode(A.LINES)}else dz.setMode(A.TRIANGLES);else if(w.isLine){let $J=y.linewidth;if($J===void 0)$J=1;Dz.setLineWidth($J*ZJ());if(w.isLineSegments)dz.setMode(A.LINES);else if(w.isLineLoop)dz.setMode(A.LINE_LOOP);else dz.setMode(A.LINE_STRIP)}else if(w.isPoints)dz.setMode(A.POINTS);else if(w.isSprite)dz.setMode(A.TRIANGLES);if(w.isBatchedMesh)if(!_z.get("WEBGL_multi_draw")){const{_multiDrawStarts:$J,_multiDrawCounts:kz,_multiDrawCount:KJ}=w,xz=Uz?N.get(Uz).bytesPerElement:1,EJ=Lz.get(y).currentProgram.getUniforms();for(let WJ=0;WJ<KJ;WJ++){EJ.setValue(A,"_gl_DrawID",WJ);dz.render($J[WJ]/xz,kz[WJ])}}else dz.renderMultiDraw(w._multiDrawStarts,w._multiDrawCounts,w._multiDrawCount);else if(w.isInstancedMesh)dz.renderInstances(Yz,sz,w.count);else if(f.isInstancedBufferGeometry){const $J=f._maxInstanceCount!==void 0?f._maxInstanceCount:1/0,kz=Math.min(f.instanceCount,$J);dz.renderInstances(Yz,sz,kz)}else dz.render(Yz,sz)};function kJ(K,H,f,y){if(R!==null&&K.isNodeMaterial)R.setObject(y,K);if(nz===!0)x.setState(K,f,!1);if(K.transparent===!0&&K.side===DoubleSide&&K.forceSinglePass===!1){K.side=BackSide;K.needsUpdate=!0;FJ(K,H,y);K.side=FrontSide;K.needsUpdate=!0;FJ(K,H,y);K.side=DoubleSide}else FJ(K,H,y)}this.compile=function(K,H,f=null){if(f===null)f=K;if(R!==null)R.renderStart(K,H,f);O=Wz.get(f);O.init(H);q.push(O);f.traverseVisible(function(w){if(w.isLight&&w.layers.test(H.layers)){O.pushLight(w);if(w.castShadow)O.pushShadow(w)}});if(K!==f)K.traverseVisible(function(w){if(w.isLight&&w.layers.test(H.layers)){O.pushLight(w);if(w.castShadow)O.pushShadow(w)}});O.setupLights();if(R!==null)R.updateLights(O.state.lightsArray);qJ=this.localClippingEnabled;nz=x.init(this.clippingPlanes,qJ);if(nz===!0)x.setGlobalState(this.clippingPlanes,H);if(R!==null)p.render(O.state.shadowsArray,f,H);const y=new Set;K.traverse(function(w){if(!(w.isMesh||w.isPoints||w.isLine||w.isSprite))return;const Kz=w.material;if(Kz)if(Array.isArray(Kz))for(let Vz=0;Vz<Kz.length;Vz++){const $z=Kz[Vz];kJ($z,f,H,w);y.add($z)}else{kJ(Kz,f,H,w);y.add(Kz)}});O=q.pop();if(R!==null)R.renderEnd();return y};this.compileAsync=function(K,H,f=null){const y=this.compile(K,H,f);return new Promise((w)=>{function Kz(){y.forEach(function(Vz){const Uz=Lz.get(Vz).currentProgram;if(Uz===void 0||Uz.isReady())y.delete(Vz)});if(y.size===0){w(K);return}setTimeout(Kz,10)}if(_z.get("KHR_parallel_shader_compile")!==null)Kz();else setTimeout(Kz,10)})};let fJ=null;function xQ(K){if(fJ)fJ(K)}function dJ(){XJ.stop()}function uJ(){XJ.start()}const XJ=new tJ;XJ.setAnimationLoop(xQ);if(typeof self<"u")XJ.setContext(self);this.setAnimationLoop=function(K){fJ=K;Ez.setAnimationLoop(K);K===null?XJ.stop():XJ.start()};Ez.addEventListener("sessionstart",dJ);Ez.addEventListener("sessionend",uJ);this.render=function(K,H){if(H!==void 0&&H.isCamera!==!0){error("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(o===!0)return;if(R!==null)R.renderStart(K,H);const f=Ez.enabled===!0&&Ez.isPresenting===!0,y=V!==null&&(j===null||f)&&V.begin(T,j);if(K.matrixWorldAutoUpdate===!0)K.updateMatrixWorld();if(H.parent===null&&H.matrixWorldAutoUpdate===!0)H.updateMatrixWorld();if(Ez.enabled===!0&&Ez.isPresenting===!0&&(V===null||V.isCompositing()===!1)){if(Ez.cameraAutoUpdate===!0)Ez.updateCamera(H);H=Ez.getCamera()}if(K.isScene===!0)K.onBeforeRender(T,K,H,j);O=Wz.get(K,q.length);O.init(H);O.state.textureUnits=Cz.getTextureUnits();q.push(O);NJ.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse);if(H.isArrayCamera)cz.setFromArrayCamera(H);else hz.setFromProjectionMatrix(NJ,WebGLCoordinateSystem,H.reversedDepth);qJ=this.localClippingEnabled;nz=x.init(this.clippingPlanes,qJ);I=zz.get(K,v.length);I.init();v.push(I);this.info.render.frame++;if(Ez.enabled===!0&&Ez.isPresenting===!0){const Vz=T.xr.getDepthSensingMesh();if(Vz!==null)hJ(Vz,H,-1/0,T.sortObjects)}hJ(K,H,0,T.sortObjects);I.finish();if(R!==null)R.updateLights(O.state.lightsArray);if(T.sortObjects===!0)I.sort(Az,lz);GJ=Ez.enabled===!1||Ez.isPresenting===!1||Ez.hasDepthSensing()===!1;if(GJ)Qz.addToRenderList(I,K);if(this.info.autoReset===!0)this.info.reset();if(nz===!0)x.beginShadows();const w=O.state.shadowsArray;p.render(w,K,H);if(nz===!0)x.endShadows();if((y&&V.hasRenderPass())===!1){const{opaque:Vz,transmissive:$z}=I;O.setupLights();if(H.isArrayCamera){const Uz=H.cameras;if($z.length>0)for(let Hz=0,Sz=Uz.length;Hz<Sz;Hz++){const vz=Uz[Hz];gJ(Vz,$z,K,vz)}if(GJ)Qz.render(K);for(let Hz=0,Sz=Uz.length;Hz<Sz;Hz++){const vz=Uz[Hz];pJ(I,K,vz,vz.viewport)}}else{if($z.length>0)gJ(Vz,$z,K,H);if(GJ)Qz.render(K);pJ(I,K,H)}}if(j!==null&&a===0){Cz.updateMultisampleRenderTarget(j);Cz.updateRenderTargetMipmap(j)}if(y)V.end(T);if(K.isScene===!0)K.onAfterRender(T,K,H);e.resetDefaultState();Iz=-1;n=null;q.pop();if(q.length>0){O=q[q.length-1];Cz.setTextureUnits(O.state.textureUnits);if(nz===!0)x.setGlobalState(T.clippingPlanes,O.state.camera)}else O=null;v.pop();if(v.length>0)I=v[v.length-1];else I=null;if(R!==null)R.renderEnd()};function hJ(K,H,f,y){if(K.visible===!1)return;if(K.layers.test(H.layers)){if(K.isGroup)f=K.renderOrder;else if(K.isLOD){if(K.autoUpdate===!0)K.update(H)}else if(K.isLight){O.pushLight(K);if(K.castShadow)O.pushShadow(K)}else if(K.isSprite){const Vz=H.isArrayCamera?cz:hz;if(!K.frustumCulled||K.intersectsFrustum(Vz)){if(y)JJ.setFromMatrixPosition(K.matrixWorld).applyMatrix4(NJ);const $z=L.update(K),Uz=K.material;if(Uz.visible)I.push(K,$z,Uz,f,JJ.z,null,H)}}else if(K.isMesh||K.isLine||K.isPoints){const Vz=H.isArrayCamera?cz:hz;if(!K.frustumCulled||K.intersectsFrustum(Vz)){const $z=L.update(K),Uz=K.material;if(y){if(K.boundingSphere!==void 0){if(K.boundingSphere===null)K.computeBoundingSphere();JJ.copy(K.boundingSphere.center)}else{if($z.boundingSphere===null)$z.computeBoundingSphere();JJ.copy($z.boundingSphere.center)}JJ.applyMatrix4(K.matrixWorld).applyMatrix4(NJ)}if(Array.isArray(Uz)){const Hz=$z.groups;for(let Sz=0,vz=Hz.length;Sz<vz;Sz++){const Yz=Hz[Sz],Tz=Uz[Yz.materialIndex];if(Tz&&Tz.visible)I.push(K,$z,Tz,f,JJ.z,Yz,H)}}else if(Uz.visible)I.push(K,$z,Uz,f,JJ.z,null,H)}}}const Kz=K.children;for(let Vz=0,$z=Kz.length;Vz<$z;Vz++)hJ(Kz[Vz],H,f,y)}function pJ(K,H,f,y){const{opaque:w,transmissive:Kz,transparent:Vz}=K;O.setupLightsView(f);if(nz===!0)x.setGlobalState(T.clippingPlanes,f);if(y)Dz.viewport(t.copy(y));if(w.length>0)CJ(w,H,f);if(Kz.length>0)CJ(Kz,H,f);if(Vz.length>0)CJ(Vz,H,f);Dz.buffers.depth.setTest(!0);Dz.buffers.depth.setMask(!0);Dz.buffers.color.setMask(!0);Dz.setPolygonOffset(!1)}function gJ(K,H,f,y){if((f.isScene===!0?f.overrideMaterial:null)!==null)return;if(O.state.transmissionRenderTarget[y.id]===void 0){const Yz=_z.has("EXT_color_buffer_half_float")||_z.has("EXT_color_buffer_float");O.state.transmissionRenderTarget[y.id]=new WebGLRenderTarget(1,1,{generateMipmaps:!0,type:Yz?HalfFloatType:UnsignedByteType,minFilter:LinearMipmapLinearFilter,samples:Math.max(4,tz.samples),stencilBuffer:Z,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ColorManagement.workingColorSpace})}const Kz=O.state.transmissionRenderTarget[y.id],Vz=y.viewport||t;Kz.setSize(Vz.z*T.transmissionResolutionScale,Vz.w*T.transmissionResolutionScale);const $z=T.getRenderTarget(),Uz=T.getActiveCubeFace(),Hz=T.getActiveMipmapLevel();T.setRenderTarget(Kz);T.getClearColor(c);Jz=T.getClearAlpha();if(Jz<1)T.setClearColor(16777215,0.5);T.clear();if(GJ)Qz.render(f);const Sz=T.toneMapping;T.toneMapping=NoToneMapping;const vz=y.viewport;if(y.viewport!==void 0)y.viewport=void 0;O.setupLightsView(y);if(nz===!0)x.setGlobalState(T.clippingPlanes,y);CJ(K,f,y);Cz.updateMultisampleRenderTarget(Kz);Cz.updateRenderTargetMipmap(Kz);if(_z.has("WEBGL_multisampled_render_to_texture")===!1){let Yz=!1;for(let Tz=0,sz=H.length;Tz<sz;Tz++){const pz=H[Tz],{object:dz,geometry:$J,material:kz,group:KJ}=pz;if(kz.side===DoubleSide&&dz.layers.test(y.layers)){const xz=kz.side;kz.side=BackSide;kz.needsUpdate=!0;lJ(dz,f,y,$J,kz,KJ);kz.side=xz;kz.needsUpdate=!0;Yz=!0}}if(Yz===!0){Cz.updateMultisampleRenderTarget(Kz);Cz.updateRenderTargetMipmap(Kz)}}T.setRenderTarget($z,Uz,Hz);T.setClearColor(c,Jz);if(vz!==void 0)y.viewport=vz;T.toneMapping=Sz}function CJ(K,H,f){const y=H.isScene===!0?H.overrideMaterial:null;for(let w=0,Kz=K.length;w<Kz;w++){const Vz=K[w],{object:$z,geometry:Uz,group:Hz}=Vz;let Sz=Vz.material;if(Sz.allowOverride===!0&&y!==null)Sz=y;if($z.layers.test(f.layers))lJ($z,H,f,Uz,Sz,Hz)}}function lJ(K,H,f,y,w,Kz){if(R!==null&&w.isNodeMaterial)R.setObject(K,w);K.onBeforeRender(T,H,f,y,w,Kz);K.modelViewMatrix.multiplyMatrices(f.matrixWorldInverse,K.matrixWorld);K.normalMatrix.getNormalMatrix(K.modelViewMatrix);w.onBeforeRender(T,H,f,y,K,Kz);if(w.transparent===!0&&w.side===DoubleSide&&w.forceSinglePass===!1){w.side=BackSide;w.needsUpdate=!0;T.renderBufferDirect(f,H,y,w,K,Kz);w.side=FrontSide;w.needsUpdate=!0;T.renderBufferDirect(f,H,y,w,K,Kz);w.side=DoubleSide}else T.renderBufferDirect(f,H,y,w,K,Kz);K.onAfterRender(T,H,f,y,w,Kz)}function mJ(K){let H=0;for(const f of K)if(f.texture!==null)H++;return H}function FJ(K,H,f){if(H.isScene!==!0)H=BJ;const y=Lz.get(K),w=O.state.lights,Kz=O.state.shadowsArray,Vz=w.state.version,$z=i.getParameters(K,w.state,Kz,H,f,O.state.lightProbeGridArray),Uz=i.getProgramCacheKey($z);let Hz=y.programs;y.environment=K.isMeshStandardMaterial||K.isMeshLambertMaterial||K.isMeshPhongMaterial?H.environment:null;y.fog=H.fog;const Sz=K.isMeshStandardMaterial||K.isMeshLambertMaterial&&!K.envMap||K.isMeshPhongMaterial&&!K.envMap;y.envMap=QJ.get(K.envMap||y.environment,Sz);y.envMapRotation=y.environment!==null&&K.envMap===null?H.environmentRotation:K.envMapRotation;if(Hz===void 0){K.addEventListener("dispose",Zz);Hz=new Map;y.programs=Hz;y.programVariants=new Map}let vz=Hz.get(Uz);if(vz!==void 0){if(y.currentProgram===vz&&y.lightsStateVersion===Vz){nJ(K,$z);return vz}}else{$z.uniforms=i.getUniforms(K);if(R!==null&&K.isNodeMaterial)R.build(K,f,$z);K.onBeforeCompile($z,T);vz=i.acquireProgram($z,Uz);Hz.set(Uz,vz);y.uniforms=$z.uniforms}const Yz=y.uniforms;if(!K.isShaderMaterial&&!K.isRawShaderMaterial||K.clipping===!0)Yz.clippingPlanes=x.uniform;nJ(K,$z);y.needsLights=uQ(K);y.lightsStateVersion=Vz;if(y.needsLights){Yz.ambientLightColor.value=w.state.ambient;Yz.lightProbe.value=w.state.probe;Yz.sunLights.value=w.state.sun;Yz.sunLightShadows.value=w.state.sunShadow;Yz.directionalLights.value=w.state.directional;Yz.directionalLightShadows.value=w.state.directionalShadow;Yz.spotLights.value=w.state.spot;Yz.spotLightShadows.value=w.state.spotShadow;Yz.rectAreaLights.value=w.state.rectArea;Yz.ltc_1.value=w.state.rectAreaLTC1;Yz.ltc_2.value=w.state.rectAreaLTC2;Yz.pointLights.value=w.state.point;Yz.pointLightShadows.value=w.state.pointShadow;Yz.hemisphereLights.value=w.state.hemi;Yz.sunShadowMatrix.value=w.state.sunShadowMatrix;Yz.sunShadowCascade.value=w.state.sunShadowCascade;Yz.directionalShadowMatrix.value=w.state.directionalShadowMatrix;Yz.spotLightMatrix.value=w.state.spotLightMatrix;Yz.spotLightMap.value=w.state.spotLightMap;Yz.pointShadowMatrix.value=w.state.pointShadowMatrix}y.numLightProbeGrids=mJ(O.state.lightProbeGridArray);y.currentProgram=vz;y.uniformsList=null;return vz}function _Q(K,H,f,y,w){const Kz=Lz.get(K),Vz=Kz.currentProgram.id+","+y+","+w;let $z=Kz.programVariants.get(Vz);if($z===void 0){$z=FJ(K,H,f);Kz.programVariants.set(Vz,$z)}else{Kz.currentProgram=$z;Kz.uniformsList=null;Kz.outputColorSpace=y;Kz.toneMapping=w}return $z}function cJ(K){if(K.uniformsList===null){const H=K.currentProgram.getUniforms();K.uniformsList=wJ.seqWithValue(H.seq,K.uniforms)}return K.uniformsList}function nJ(K,H){const f=Lz.get(K);f.outputColorSpace=H.outputColorSpace;f.batching=H.batching;f.batchingColor=H.batchingColor;f.instancing=H.instancing;f.instancingColor=H.instancingColor;f.instancingMorph=H.instancingMorph;f.skinning=H.skinning;f.morphTargets=H.morphTargets;f.morphNormals=H.morphNormals;f.morphColors=H.morphColors;f.morphTargetsCount=H.morphTargetsCount;f.numClippingPlanes=H.numClippingPlanes;f.numIntersection=H.numClipIntersection;f.vertexAlphas=H.vertexAlphas;f.vertexTangents=H.vertexTangents;f.toneMapping=H.toneMapping}function bQ(K,H,f,y,w){if(H.isScene!==!0)H=BJ;Cz.resetTextureUnits();const Kz=H.fog,Vz=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?H.environment:null,$z=j===null?T.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:ColorManagement.workingColorSpace,Uz=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap,Hz=QJ.get(y.envMap||Vz,Uz),Sz=y.vertexColors===!0&&!!f.attributes.color&&f.attributes.color.itemSize===4,vz=!!f.attributes.tangent&&(!!y.normalMap||y.anisotropy>0),Yz=!!f.morphAttributes.position,Tz=!!f.morphAttributes.normal,sz=!!f.morphAttributes.color;let pz=NoToneMapping;if(y.toneMapped){if(j===null||j.isXRRenderTarget===!0)pz=T.toneMapping}const dz=f.morphAttributes.position||f.morphAttributes.normal||f.morphAttributes.color,$J=dz!==void 0?dz.length:0,kz=Lz.get(y),KJ=O.state.lights;if(nz===!0){if(qJ===!0||K!==n){const mz=K===n&&y.id===Iz;x.setState(y,K,mz)}}let xz=!1,EJ=!1;if(y.version===kz.__version){if(kz.needsLights&&kz.lightsStateVersion!==KJ.state.version)xz=!0;else if(w.isBatchedMesh&&kz.batching===!1)xz=!0;else if(!w.isBatchedMesh&&kz.batching===!0)xz=!0;else if(w.isBatchedMesh&&kz.batchingColor===!0&&w._colorsTexture===null)xz=!0;else if(w.isBatchedMesh&&kz.batchingColor===!1&&w._colorsTexture!==null)xz=!0;else if(w.isInstancedMesh&&kz.instancing===!1)xz=!0;else if(!w.isInstancedMesh&&kz.instancing===!0)xz=!0;else if(w.isSkinnedMesh&&kz.skinning===!1)xz=!0;else if(!w.isSkinnedMesh&&kz.skinning===!0)xz=!0;else if(w.isInstancedMesh&&kz.instancingColor===!0&&w.instanceColor===null)xz=!0;else if(w.isInstancedMesh&&kz.instancingColor===!1&&w.instanceColor!==null)xz=!0;else if(w.isInstancedMesh&&kz.instancingMorph===!0&&w.morphTexture===null)xz=!0;else if(w.isInstancedMesh&&kz.instancingMorph===!1&&w.morphTexture!==null)xz=!0;else if(kz.envMap!==Hz)xz=!0;else if(y.fog===!0&&kz.fog!==Kz)xz=!0;else if(kz.numClippingPlanes!==void 0&&(kz.numClippingPlanes!==x.numPlanes||kz.numIntersection!==x.numIntersection))xz=!0;else if(kz.vertexAlphas!==Sz)xz=!0;else if(kz.vertexTangents!==vz)xz=!0;else if(kz.morphTargets!==Yz)xz=!0;else if(kz.morphNormals!==Tz)xz=!0;else if(kz.morphColors!==sz)xz=!0;else if(kz.morphTargetsCount!==$J)xz=!0;else if(kz.numLightProbeGrids!==mJ(O.state.lightProbeGridArray))xz=!0;else if(kz.outputColorSpace!==$z||kz.toneMapping!==pz)EJ=!0}else{xz=!0;kz.__version=y.version}let WJ=kz.currentProgram;if(xz===!0||EJ===!0){WJ=EJ===!0?_Q(y,H,w,$z,pz):FJ(y,H,w);if(R&&y.isNodeMaterial)R.onUpdateProgram(y,WJ,kz)}let SJ=!1,HJ=!1,AJ=!1;const jz=WJ.getUniforms(),zJ=kz.uniforms;if(Dz.useProgram(WJ.program)){SJ=!0;HJ=!0;AJ=!0}if(y.id!==Iz){Iz=y.id;HJ=!0}if(SJ||n!==K){if(Dz.buffers.depth.getReversed()&&K.reversedDepth!==!0){K._reversedDepth=!0;K.updateProjectionMatrix()}jz.setValue(A,"projectionMatrix",K.projectionMatrix);jz.setValue(A,"viewMatrix",K.matrixWorldInverse);const ez=jz.map.cameraPosition;if(ez!==void 0)ez.setValue(A,oz.setFromMatrixPosition(K.matrixWorld));if(tz.logarithmicDepthBuffer)jz.setValue(A,"logDepthBufFC",2/(Math.log(K.far+1)/Math.LN2));if(y.isMeshPhongMaterial||y.isMeshToonMaterial||y.isMeshLambertMaterial||y.isMeshBasicMaterial||y.isMeshStandardMaterial||y.isShaderMaterial)jz.setValue(A,"isOrthographic",K.isOrthographicCamera===!0);if(n!==K){n=K;HJ=!0;AJ=!0}}if(kz.needsLights){if(KJ.state.sunShadowMap.length>0)jz.setValue(A,"sunShadowMap",KJ.state.sunShadowMap,Cz);if(KJ.state.directionalShadowMap.length>0)jz.setValue(A,"directionalShadowMap",KJ.state.directionalShadowMap,Cz);if(KJ.state.spotShadowMap.length>0)jz.setValue(A,"spotShadowMap",KJ.state.spotShadowMap,Cz);if(KJ.state.pointShadowMap.length>0)jz.setValue(A,"pointShadowMap",KJ.state.pointShadowMap,Cz)}if(w.isSkinnedMesh){jz.setOptional(A,w,"bindMatrix");jz.setOptional(A,w,"bindMatrixInverse");const mz=w.skeleton;if(mz){if(mz.boneTexture===null)mz.computeBoneTexture();jz.setValue(A,"boneTexture",mz.boneTexture,Cz)}}if(w.isBatchedMesh){jz.setOptional(A,w,"batchingTexture");jz.setValue(A,"batchingTexture",w._matricesTexture,Cz);jz.setOptional(A,w,"batchingIdTexture");jz.setValue(A,"batchingIdTexture",w._indirectTexture,Cz);jz.setOptional(A,w,"batchingColorTexture");if(w._colorsTexture!==null)jz.setValue(A,"batchingColorTexture",w._colorsTexture,Cz)}const VJ=f.morphAttributes;if(VJ.position!==void 0||VJ.normal!==void 0||VJ.color!==void 0)Y.update(w,f,WJ);if(HJ||kz.receiveShadow!==w.receiveShadow){kz.receiveShadow=w.receiveShadow;jz.setValue(A,"receiveShadow",w.receiveShadow)}if((y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial)&&y.envMap===null&&H.environment!==null)zJ.envMapIntensity.value=H.environmentIntensity;if(zJ.dfgLUT!==void 0)zJ.dfgLUT.value=R6();if(HJ){jz.setValue(A,"toneMappingExposure",T.toneMappingExposure);if(kz.needsLights)dQ(zJ,AJ);if(Kz&&y.fog===!0)m.refreshFogUniforms(zJ,Kz);m.refreshMaterialUniforms(zJ,y,wz,yz,O.state.transmissionRenderTarget[K.id]);if(kz.needsLights&&kz.numLightProbeGrids>0){const mz=P;let ez=0;for(const IJ of O.state.lightProbeGridArray){if(IJ.texture===null)continue;mz.textures[ez]=IJ.texture;mz.min[ez]=IJ.boundingBox.min;mz.max[ez]=IJ.boundingBox.max;mz.resolution[ez]=IJ.resolution;ez++}for(const IJ in mz)mz[IJ].length=ez;zJ.probesSH.value=mz.textures;zJ.probesMin.value=mz.min;zJ.probesMax.value=mz.max;zJ.probesResolution.value=mz.resolution}wJ.upload(A,cJ(kz),zJ,Cz)}if(y.isShaderMaterial&&y.uniformsNeedUpdate===!0){wJ.upload(A,cJ(kz),zJ,Cz);y.uniformsNeedUpdate=!1}if(y.isSpriteMaterial)jz.setValue(A,"center",w.center);jz.setValue(A,"modelViewMatrix",w.modelViewMatrix);jz.setValue(A,"normalMatrix",w.normalMatrix);jz.setValue(A,"modelMatrix",w.matrixWorld);if(y.uniformsGroups!==void 0){const mz=y.uniformsGroups;for(let ez=0,IJ=mz.length;ez<IJ;ez++){const sJ=mz[ez];qz.update(sJ,WJ);qz.bind(sJ,WJ)}}return WJ}function dQ(K,H){K.ambientLightColor.needsUpdate=H;K.lightProbe.needsUpdate=H;K.sunLights.needsUpdate=H;K.sunLightShadows.needsUpdate=H;K.directionalLights.needsUpdate=H;K.directionalLightShadows.needsUpdate=H;K.pointLights.needsUpdate=H;K.pointLightShadows.needsUpdate=H;K.spotLights.needsUpdate=H;K.spotLightShadows.needsUpdate=H;K.rectAreaLights.needsUpdate=H;K.hemisphereLights.needsUpdate=H}function uQ(K){return K.isMeshLambertMaterial||K.isMeshToonMaterial||K.isMeshPhongMaterial||K.isMeshStandardMaterial||K.isShadowMaterial||K.isShaderMaterial&&K.lights===!0}this.getActiveCubeFace=function(){return s};this.getActiveMipmapLevel=function(){return a};this.getRenderTarget=function(){return j};this.setRenderTargetTextures=function(K,H,f){const y=Lz.get(K);y.__autoAllocateDepthBuffer=K.resolveDepthBuffer===!1;if(y.__autoAllocateDepthBuffer===!1)y.__useRenderToTexture=!1;Lz.get(K.texture).__webglTexture=H;Lz.get(K.depthTexture).__webglTexture=y.__autoAllocateDepthBuffer?void 0:f;y.__hasExternalTextures=!0};this.setRenderTargetFramebuffer=function(K,H){const f=Lz.get(K);f.__webglFramebuffer=H;f.__useDefaultFramebuffer=H===void 0};this.setRenderTarget=function(K,H=0,f=0){j=K;s=H;a=f;let y=null,w=!1,Kz=!1;if(K){const $z=Lz.get(K);if($z.__useDefaultFramebuffer!==void 0){Dz.bindFramebuffer(A.FRAMEBUFFER,$z.__webglFramebuffer);t.copy(K.viewport);Gz.copy(K.scissor);Mz=K.scissorTest;Dz.viewport(t);Dz.scissor(Gz);Dz.setScissorTest(Mz);Iz=-1;return}else if($z.__webglFramebuffer===void 0)Cz.setupRenderTarget(K);else if($z.__hasExternalTextures)Cz.rebindTextures(K,Lz.get(K.texture).__webglTexture,Lz.get(K.depthTexture).__webglTexture);else if(K.depthBuffer){const Sz=K.depthTexture;if($z.__boundDepthTexture!==Sz){if(Sz!==null&&Lz.has(Sz)&&(K.width!==Sz.image.width||K.height!==Sz.image.height))throw Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Cz.setupDepthRenderbuffer(K)}}const Uz=K.texture;if(Uz.isData3DTexture||Uz.isDataArrayTexture||Uz.isCompressedArrayTexture)Kz=!0;const Hz=Lz.get(K).__webglFramebuffer;if(K.isWebGLCubeRenderTarget){if(Array.isArray(Hz[H]))y=Hz[H][f];else y=Hz[H];w=!0}else if(K.samples>0&&Cz.useMultisampledRTT(K)===!1)y=Lz.get(K).__webglMultisampledFramebuffer;else if(Array.isArray(Hz))y=Hz[f];else y=Hz;t.copy(K.viewport);Gz.copy(K.scissor);Mz=K.scissorTest}else{t.copy(fz).multiplyScalar(wz).floor();Gz.copy(Pz).multiplyScalar(wz).floor();Mz=gz}if(f!==0)y=l;if(Dz.bindFramebuffer(A.FRAMEBUFFER,y))Dz.drawBuffers(K,y);Dz.viewport(t);Dz.scissor(Gz);Dz.setScissorTest(Mz);if(w){const $z=Lz.get(K.texture);A.framebufferTexture2D(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_CUBE_MAP_POSITIVE_X+H,$z.__webglTexture,f)}else if(Kz){const $z=H;for(let Uz=0;Uz<K.textures.length;Uz++){const Hz=Lz.get(K.textures[Uz]);A.framebufferTextureLayer(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0+Uz,Hz.__webglTexture,f,$z)}}else if(K!==null&&f!==0){const $z=Lz.get(K.texture);A.framebufferTexture2D(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,$z.__webglTexture,f)}Iz=-1};function oJ(K){const H=Lz.get(K);if(H.__readFormat!==K.format||H.__readType!==K.type){H.__readFormat=K.format;H.__readType=K.type;H.__formatReadable=tz.textureFormatReadable(K.format);H.__typeReadable=tz.textureTypeReadable(K.type)}return H}this.readRenderTargetPixels=function(K,H,f,y,w,Kz,Vz,$z=0){if(!(K&&K.isWebGLRenderTarget)){error("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Uz=Lz.get(K).__webglFramebuffer;if(K.isWebGLCubeRenderTarget&&Vz!==void 0){Uz=Uz[Vz];if(Array.isArray(Uz))Uz=Uz[0]}if(Uz){Dz.bindFramebuffer(A.FRAMEBUFFER,Uz);try{const Hz=K.textures[$z],Sz=Hz.format,vz=Hz.type;if(K.textures.length>1)A.readBuffer(A.COLOR_ATTACHMENT0+$z);const Yz=oJ(Hz);if(Yz.__formatReadable===!1){error("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Yz.__typeReadable===!1){error("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}if(H>=0&&H<=K.width-y&&(f>=0&&f<=K.height-w))A.readPixels(H,f,y,w,r.convert(Sz),r.convert(vz),Kz)}finally{const Hz=j!==null?Lz.get(j).__webglFramebuffer:null;Dz.bindFramebuffer(A.FRAMEBUFFER,Hz)}}};this.readRenderTargetPixelsAsync=async function(K,H,f,y,w,Kz,Vz,$z=0){if(!(K&&K.isWebGLRenderTarget))throw Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Uz=Lz.get(K).__webglFramebuffer;if(K.isWebGLCubeRenderTarget&&Vz!==void 0){Uz=Uz[Vz];if(Array.isArray(Uz))Uz=Uz[0]}if(Uz)if(H>=0&&H<=K.width-y&&(f>=0&&f<=K.height-w)){Dz.bindFramebuffer(A.FRAMEBUFFER,Uz);const Hz=K.textures[$z],Sz=Hz.format,vz=Hz.type;if(K.textures.length>1)A.readBuffer(A.COLOR_ATTACHMENT0+$z);const Yz=oJ(Hz);if(Yz.__formatReadable===!1)throw Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Yz.__typeReadable===!1)throw Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Tz=A.createBuffer();A.bindBuffer(A.PIXEL_PACK_BUFFER,Tz);A.bufferData(A.PIXEL_PACK_BUFFER,Kz.byteLength,A.STREAM_READ);A.readPixels(H,f,y,w,r.convert(Sz),r.convert(vz),0);A.bindBuffer(A.PIXEL_PACK_BUFFER,null);const sz=j!==null?Lz.get(j).__webglFramebuffer:null;Dz.bindFramebuffer(A.FRAMEBUFFER,sz);const pz=A.fenceSync(A.SYNC_GPU_COMMANDS_COMPLETE,0);A.flush();await cQ(A,pz,4);A.bindBuffer(A.PIXEL_PACK_BUFFER,Tz);A.getBufferSubData(A.PIXEL_PACK_BUFFER,0,Kz);A.bindBuffer(A.PIXEL_PACK_BUFFER,null);A.deleteBuffer(Tz);A.deleteSync(pz);return Kz}else throw Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")};this.copyFramebufferToTexture=function(K,H=null,f=0){const y=Math.pow(2,-f),w=Math.floor(K.image.width*y),Kz=Math.floor(K.image.height*y),Vz=H!==null?H.x:0,$z=H!==null?H.y:0;Cz.setTexture2D(K,0);A.copyTexSubImage2D(A.TEXTURE_2D,f,0,0,Vz,$z,w,Kz);Dz.unbindTexture()};this.copyTextureToTexture=function(K,H,f=null,y=null,w=0,Kz=0){let Vz,$z,Uz,Hz,Sz,vz,Yz,Tz,sz;const pz=K.isCompressedTexture?K.mipmaps[Kz]:K.image;if(f!==null){Vz=f.max.x-f.min.x;$z=f.max.y-f.min.y;Uz=f.isBox3?f.max.z-f.min.z:1;Hz=f.min.x;Sz=f.min.y;vz=f.isBox3?f.min.z:0}else{const jz=Math.pow(2,-w);Vz=Math.floor(pz.width*jz);$z=Math.floor(pz.height*jz);if(K.isDataArrayTexture)Uz=pz.depth;else if(K.isData3DTexture)Uz=Math.floor(pz.depth*jz);else Uz=1;Hz=0;Sz=0;vz=0}if(y!==null){Yz=y.x;Tz=y.y;sz=y.z}else{Yz=0;Tz=0;sz=0}const dz=r.convert(H.format),$J=r.convert(H.type);let kz;if(H.isData3DTexture){Cz.setTexture3D(H,0);kz=A.TEXTURE_3D}else if(H.isDataArrayTexture||H.isCompressedArrayTexture){Cz.setTexture2DArray(H,0);kz=A.TEXTURE_2D_ARRAY}else{Cz.setTexture2D(H,0);kz=A.TEXTURE_2D}Dz.activeTexture(A.TEXTURE0);Dz.pixelStorei(A.UNPACK_FLIP_Y_WEBGL,H.flipY);Dz.pixelStorei(A.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha);Dz.pixelStorei(A.UNPACK_ALIGNMENT,H.unpackAlignment);const KJ=Dz.getParameter(A.UNPACK_ROW_LENGTH),xz=Dz.getParameter(A.UNPACK_IMAGE_HEIGHT),EJ=Dz.getParameter(A.UNPACK_SKIP_PIXELS),WJ=Dz.getParameter(A.UNPACK_SKIP_ROWS),SJ=Dz.getParameter(A.UNPACK_SKIP_IMAGES);Dz.pixelStorei(A.UNPACK_ROW_LENGTH,pz.width);Dz.pixelStorei(A.UNPACK_IMAGE_HEIGHT,pz.height);Dz.pixelStorei(A.UNPACK_SKIP_PIXELS,Hz);Dz.pixelStorei(A.UNPACK_SKIP_ROWS,Sz);Dz.pixelStorei(A.UNPACK_SKIP_IMAGES,vz);const HJ=K.isDataArrayTexture||K.isData3DTexture,AJ=H.isDataArrayTexture||H.isData3DTexture;if(K.isDepthTexture){const jz=Lz.get(K),zJ=Lz.get(H),VJ=Lz.get(jz.__renderTarget),mz=Lz.get(zJ.__renderTarget);Dz.bindFramebuffer(A.READ_FRAMEBUFFER,VJ.__webglFramebuffer);Dz.bindFramebuffer(A.DRAW_FRAMEBUFFER,mz.__webglFramebuffer);for(let ez=0;ez<Uz;ez++){if(HJ){A.framebufferTextureLayer(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,Lz.get(K).__webglTexture,w,vz+ez);A.framebufferTextureLayer(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,Lz.get(H).__webglTexture,Kz,sz+ez)}A.blitFramebuffer(Hz,Sz,Hz+Vz,Sz+$z,Yz,Tz,Yz+Vz,Tz+$z,A.DEPTH_BUFFER_BIT,A.NEAREST)}Dz.bindFramebuffer(A.READ_FRAMEBUFFER,null);Dz.bindFramebuffer(A.DRAW_FRAMEBUFFER,null)}else if(w!==0||K.isRenderTargetTexture||Lz.has(K)){const jz=Lz.get(K),zJ=Lz.get(H);Dz.bindFramebuffer(A.READ_FRAMEBUFFER,Bz);Dz.bindFramebuffer(A.DRAW_FRAMEBUFFER,F);for(let VJ=0;VJ<Uz;VJ++){if(HJ)A.framebufferTextureLayer(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,jz.__webglTexture,w,vz+VJ);else A.framebufferTexture2D(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,jz.__webglTexture,w);if(AJ)A.framebufferTextureLayer(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,zJ.__webglTexture,Kz,sz+VJ);else A.framebufferTexture2D(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,zJ.__webglTexture,Kz);if(w!==0)A.blitFramebuffer(Hz,Sz,Hz+Vz,Sz+$z,Yz,Tz,Yz+Vz,Tz+$z,A.COLOR_BUFFER_BIT,A.NEAREST);else if(AJ)A.copyTexSubImage3D(kz,Kz,Yz,Tz,sz+VJ,Hz,Sz,Vz,$z);else A.copyTexSubImage2D(kz,Kz,Yz,Tz,Hz,Sz,Vz,$z)}Dz.bindFramebuffer(A.READ_FRAMEBUFFER,null);Dz.bindFramebuffer(A.DRAW_FRAMEBUFFER,null)}else if(AJ)if(K.isDataTexture||K.isData3DTexture)A.texSubImage3D(kz,Kz,Yz,Tz,sz,Vz,$z,Uz,dz,$J,pz.data);else if(H.isCompressedArrayTexture)A.compressedTexSubImage3D(kz,Kz,Yz,Tz,sz,Vz,$z,Uz,dz,pz.data);else A.texSubImage3D(kz,Kz,Yz,Tz,sz,Vz,$z,Uz,dz,$J,pz);else if(K.isDataTexture)A.texSubImage2D(A.TEXTURE_2D,Kz,Yz,Tz,Vz,$z,dz,$J,pz.data);else if(K.isCompressedTexture)A.compressedTexSubImage2D(A.TEXTURE_2D,Kz,Yz,Tz,pz.width,pz.height,dz,pz.data);else A.texSubImage2D(A.TEXTURE_2D,Kz,Yz,Tz,Vz,$z,dz,$J,pz);Dz.pixelStorei(A.UNPACK_ROW_LENGTH,KJ);Dz.pixelStorei(A.UNPACK_IMAGE_HEIGHT,xz);Dz.pixelStorei(A.UNPACK_SKIP_PIXELS,EJ);Dz.pixelStorei(A.UNPACK_SKIP_ROWS,WJ);Dz.pixelStorei(A.UNPACK_SKIP_IMAGES,SJ);if(Kz===0&&H.generateMipmaps===!0&&H.mipmapsAutoUpdate===!0)A.generateMipmap(kz);Dz.unbindTexture()};this.initRenderTarget=function(K){if(Lz.get(K).__webglFramebuffer===void 0)Cz.setupRenderTarget(K)};this.initTexture=function(K){if(K.isCubeTexture)Cz.setTextureCube(K,0);else if(K.isData3DTexture)Cz.setTexture3D(K,0);else if(K.isDataArrayTexture||K.isCompressedArrayTexture)Cz.setTexture2DArray(K,0);else Cz.setTexture2D(K,0);Dz.unbindTexture()};this.resetState=function(){s=0;a=0;j=null;Dz.reset();e.reset()};if(typeof __THREE_DEVTOOLS__<"u")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return WebGLCoordinateSystem}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(z){this._outputColorSpace=z;const Q=this.getContext();Q.drawingBufferColorSpace=ColorManagement._getDrawingBufferColorSpace(z);Q.unpackColorSpace=ColorManagement._getUnpackColorSpace()}}export{ACESFilmicToneMapping,AddEquation,AddOperation,AdditiveBlending,AgXToneMapping,AlphaFormat,AlwaysCompare,AlwaysDepth,ArrayCamera,BackSide,BoxGeometry,BufferAttribute,BufferGeometry,ByteType,CineonToneMapping,ClampToEdgeWrapping,Color,ColorManagement,ConstantAlphaFactor,ConstantColorFactor,CubeCamera,CubeDepthTexture,CubeReflectionMapping,CubeRefractionMapping,CubeTexture,CullFaceBack,CullFaceFront,CullFaceNone,CustomBlending,CustomToneMapping,Data3DTexture,DataArrayTexture,DataTexture,DepthFormat,DepthStencilFormat,DepthTexture,DoubleSide,DstAlphaFactor,DstColorFactor,EqualCompare,EqualDepth,EquirectangularReflectionMapping,EquirectangularRefractionMapping,EventDispatcher,ExternalTexture,Float32BufferAttribute,FloatType,FrontSide,Frustum,FrustumArray,GLSL3,GreaterCompare,GreaterDepth,GreaterEqualCompare,GreaterEqualDepth,HalfFloatType,IntType,Layers,LessCompare,LessDepth,LessEqualCompare,LessEqualDepth,LinearFilter,LinearMipmapLinearFilter,LinearMipmapNearestFilter,LinearSRGBColorSpace,LinearToneMapping,LinearTransfer,Matrix3,Matrix4,MaxEquation,Mesh,MeshDepthMaterial,MeshDistanceMaterial,MinEquation,MirroredRepeatWrapping,MixOperation,MultiplyBlending,MultiplyOperation,NearestFilter,NearestMipmapLinearFilter,NearestMipmapNearestFilter,NeutralToneMapping,NeverCompare,NeverDepth,NoBlending,NoColorSpace,NoToneMapping,NormalBlending,NotEqualCompare,NotEqualDepth,ObjectSpaceNormalMap,OneFactor,OneMinusConstantAlphaFactor,OneMinusConstantColorFactor,OneMinusDstAlphaFactor,OneMinusDstColorFactor,OneMinusSrcAlphaFactor,OneMinusSrcColorFactor,OrthographicCamera,PCFShadowMap,PCFSoftShadowMap,PMREMGenerator,PerspectiveCamera,Plane,PlaneGeometry,R11_EAC_Format,RED_GREEN_RGTC2_Format,RED_RGTC1_Format,REVISION,RG11_EAC_Format,RGBAFormat,RGBAIntegerFormat,RGBA_ASTC_10x10_Format,RGBA_ASTC_10x5_Format,RGBA_ASTC_10x6_Format,RGBA_ASTC_10x8_Format,RGBA_ASTC_12x10_Format,RGBA_ASTC_12x12_Format,RGBA_ASTC_4x4_Format,RGBA_ASTC_5x4_Format,RGBA_ASTC_5x5_Format,RGBA_ASTC_6x5_Format,RGBA_ASTC_6x6_Format,RGBA_ASTC_8x5_Format,RGBA_ASTC_8x6_Format,RGBA_ASTC_8x8_Format,RGBA_BPTC_Format,RGBA_ETC2_EAC_Format,RGBA_PVRTC_2BPPV1_Format,RGBA_PVRTC_4BPPV1_Format,RGBA_S3TC_DXT1_Format,RGBA_S3TC_DXT3_Format,RGBA_S3TC_DXT5_Format,RGBFormat,RGB_BPTC_SIGNED_Format,RGB_BPTC_UNSIGNED_Format,RGB_ETC1_Format,RGB_ETC2_Format,RGB_PVRTC_2BPPV1_Format,RGB_PVRTC_4BPPV1_Format,RGB_S3TC_DXT1_Format,RGFormat,RGIntegerFormat,RawShaderMaterial,RedFormat,RedIntegerFormat,ReinhardToneMapping,RepeatWrapping,ReverseSubtractEquation,SIGNED_R11_EAC_Format,SIGNED_RED_GREEN_RGTC2_Format,SIGNED_RED_RGTC1_Format,SIGNED_RG11_EAC_Format,SRGBColorSpace,SRGBTransfer,ShaderChunk,ShaderLib,ShaderMaterial,ShortType,SrcAlphaFactor,SrcAlphaSaturateFactor,SrcColorFactor,SubtractEquation,SubtractiveBlending,TangentSpaceNormalMap,Texture,Uint16BufferAttribute,Uint32BufferAttribute,UniformsLib,UniformsUtils,UnsignedByteType,UnsignedInt101111Type,UnsignedInt248Type,UnsignedInt5999Type,UnsignedIntType,UnsignedShort4444Type,UnsignedShort5551Type,UnsignedShortType,VSMShadowMap,Vector2,Vector3,Vector4,WebGLCoordinateSystem,WebGLCubeRenderTarget,WebGLRenderTarget,WebGLRenderer,WebGLUtils,WebXRController,ZeroFactor,createCanvasElement,error,log,warn,warnOnce};