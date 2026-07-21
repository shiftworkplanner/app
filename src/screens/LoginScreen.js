import { View, Text, TouchableOpacity, Image, TextInput, ActivityIndicator, Alert } from 'react-native'
import React, { useEffect, useState } from 'react'
import { LoginImg, UserImg, GoogleImg, AppleImg, FacebookImg, PasswordImg } from '../theme/Images'
import { Formik } from 'formik';
import * as Yup from 'yup';
import { getAuth, signInAnonymously, signInWithEmailAndPassword ,signInWithCredential,GoogleAuthProvider} from '@react-native-firebase/auth'
import { getDoc } from '@react-native-firebase/firestore';
import { userDocRef } from '../services/firestore';
import { useFocusEffect } from '@react-navigation/native';
import { useRef } from 'react';
import { StyleSheet } from "react-native";
import { Fonts, Colors } from "../theme";

 export default function Login({navigation}) {

    const formikRef = useRef(null)
     const [loading,setLoading] = useState(false);
     useEffect(() => {
  const user = getAuth().currentUser;
  if (user && !user.emailVerified) {
    Alert.alert(
      'Verify your email',
      'Please check your inbox and verify your email before logging in.'
    );
  }
}, []);

   useFocusEffect(
    React.useCallback(()=>{
        formikRef.current?.resetForm();
    },[])
   )
const SignupSchema = Yup.object().shape({
  email: Yup.string()
    .email('* Invalid email')
    .required('* Email is required'),
  password: Yup.string()
    .min(8, '* Minimum 8 characters')
    .required('* Password is required'),
});

    const handleLogin = async (values,{setFieldError}) => {
      try {
         setLoading(true);

    const userCredential = await signInWithEmailAndPassword(
      getAuth(),
      values.email.trim(),
      values.password
    );

    const user = userCredential.user;

    // Always reload to get latest emailVerified status
    await user.reload();


    if (!user.emailVerified) {
      await getAuth().signOut();
      setLoading(false);

      setFieldError(
        'email',
        'Please verify your email before logging in.'
      );
      return;
    }



    // Optional but recommended: ensure user profile exists
    const userSnap = await getDoc(userDocRef(user.uid));

    if (!userSnap.exists()) {
      await getAuth().signOut();
      setLoading(false);

      setFieldError(
        'email',
        'Account data not found. Please contact support.'
      );
      return;
    }

     
      } catch (error) {
  if (error?.code === 'auth/invalid-email') {
    setFieldError('email', 'Invalid email address');
  }
  else if (error?.code === 'auth/user-not-found') {
    setFieldError('email', 'No account found with this email');
  }
  else if (error?.code === 'auth/invalid-credential') {
    setFieldError('password', 'Email or password is incorrect');
  }
  else if (error?.code === 'auth/too-many-requests') {
    setFieldError('password', 'Too many attempts. Try again later.');
  }
  else if (error?.code === 'auth/network-request-failed') {
    setFieldError('email', 'Network error. Check your connection.');
  }
  else {
    setFieldError('password', 'Login failed. Please try again.');
  }
}
  finally {
        setLoading(false)
      }
   }

   
    const gotToSignup = () => {
      navigation.navigate("Registration")

    }

    
  return (
    <View style={styles.loginContainer}>
      <Image source={LoginImg} style={styles.loginImg}/>
      <Formik
            initialValues={{
              email: '',
              password: '',
            }}
            innerRef={formikRef}
            validationSchema={SignupSchema}
            onSubmit={handleLogin}
          >
            {({
              handleChange,
              handleSubmit,
              values,
              errors,
              touched,
             setFieldError
            }) => (
              <>
      <View style={styles.mainContainer}>
        <Text style={styles.welComeText}>Hello, {"\n"} Welcome back again</Text>
      
        <View style={styles.loginInputView}>
          <Image source={UserImg} style={styles.imgInput} />
          <TextInput keyboardType='email-address'   placeholder='Email' style={styles.loginInput}  onChangeText={(text)=>{handleChange('email')(text)
           setFieldError('email','')
    }} value={values.email} />
        </View>
          {touched.email && <Text style={styles.text}>{errors.email}</Text>}

        <View style={styles.loginInputView}>
          <Image source={PasswordImg} style={styles.imgInput} />
          <TextInput keyboardType='default' secureTextEntry={true}  placeholder='Password' style={styles.loginInput}  onChangeText={(text) => {
    handleChange('password')(text);
    setFieldError('password', '');
  }} value={values.password}/>
        </View>
          {touched.password && <Text style={styles.text}>{errors.password}</Text>}
        <TouchableOpacity onPress={()=>navigation.navigate('ForgetPassword')}>
        <Text style={styles.forgetText}>Forget Password</Text>
        </TouchableOpacity>
        { loading ? <ActivityIndicator color={Colors.primary} style={{marginTop:20}} /> :
        <TouchableOpacity disabled={loading} style={styles.btn} onPress={handleSubmit}>
            <Text style={styles.btnText}>Sign in</Text>
        </TouchableOpacity> }
        {/* <Text style={styles.contiueText}>or contiue with</Text> */}
      </View>
       </>
      )}
      </Formik>
      {/* <View style={styles.socialView}>
          <View style={styles.bgImg}>
          <Image source={GoogleImg} style={styles.socialImg} />
          </View>
          <View style={styles.bgImg}>
          <Image source={AppleImg} style={styles.socialImg} />
          </View>
          <View style={styles.bgImg}>
          <Image source={FacebookImg} style={styles.socialImg} />
          </View>
      </View> */}
      <TouchableOpacity onPress={gotToSignup}>
          <Text style={styles.signupText}>Don't have an account? Sign up</Text>
      </TouchableOpacity>
    </View>
  )
}

 const styles = StyleSheet.create({
    loginContainer:{
        flex:1,
        backgroundColor:"white"
    },
    loginImg:{
        width:"100%",
        height:280,
        resizeMode:"contain"
    },
     text: {
      color: 'red',
      fontSize: 12,
      marginHorizontal: 20,
       fontFamily:Fonts.MEDIUM
    },
    mainContainer:{
        paddingHorizontal:20
    },
    welComeText:{
        fontSize:25,
        color:'black',
        fontFamily:Fonts.BOLD
    },
    loginInputView:{
        flexDirection:'row',
        alignItems:'center',
        backgroundColor:Colors.secondary,
        paddingHorizontal:10,
        borderRadius:10,
        marginTop:10
    },
    imgInput:{
        width:15,
        height:15
    },
    loginInput:{
        paddingHorizontal:10
    },
    forgetText:{
        flexDirection:'row',
        textAlign:'right',
        marginTop:5,
        fontSize:12,
        color:"black",
        fontFamily:Fonts.MEDIUM
    },
    btn:{
        backgroundColor:Colors.primary,
        padding:15,
        borderRadius:10,
        marginTop:20
    },
    btnText:{
        color:"white",
        textAlign:'center',
        fontFamily:Fonts.MEDIUM
    },
    contiueText:{
        textAlign:'center',
        marginTop:8,
        color:"black",
        fontFamily:Fonts.MEDIUM
    },
    socialView:{
        flexDirection:'row',
        justifyContent:"space-evenly",
        marginTop:20
        },
        bgImg:{
            backgroundColor:Colors.secondary,
            borderRadius:25,
            padding:10
        },
        socialImg:{
        width:35,
        height:35
        },
        signupText:{
            textAlign:'center',
            fontSize:12,
            fontFamily:Fonts.MEDIUM,
            marginTop:20
        }

})