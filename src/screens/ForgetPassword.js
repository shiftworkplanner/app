// import { View, Text, TouchableOpacity, Image, TextInput, ScrollView, ActivityIndicator, Alert } from 'react-native'
// import React, { useEffect, useState } from 'react'
// import { LoginImg, UserImg, GoogleImg, AppleImg, FacebookImg, PasswordImg } from '../theme/Images'
// import { Formik } from 'formik';
// import * as Yup from 'yup';
// import { getAuth, signInAnonymously, signInWithEmailAndPassword ,signInWithCredential,GoogleAuthProvider} from '@react-native-firebase/auth'
// import firestore from '@react-native-firebase/firestore';
// import { useFocusEffect } from '@react-navigation/native';
// import { useRef } from 'react';
// import { StyleSheet } from "react-native";
// import { Fonts, Colors } from "../theme";

//  export default function ForgetPassword({navigation}) {

//     const formikRef = useRef(null)
//      const [loading,setLoading] = useState(false);
//      useEffect(() => {
//   const user = getAuth().currentUser;
//   if (user && !user.emailVerified) {
//     Alert.alert(
//       'Verify your email',
//       'Please check your inbox and verify your email before logging in.'
//     );
//   }
// }, []);

//    useFocusEffect(
//     React.useCallback(()=>{
//         formikRef.current?.resetForm();
//     },[])
//    )
// const ResetPasswordSchema = Yup.object().shape({
//   email: Yup.string()
//     .email('* Invalid email')
//     .required('* Email is required'),
// });

//     const handleResetPassword = async (values,{setFieldError}) => {
    
//         try {
//       setLoading(true);

//       // Trigger Firebase Password Reset Link
//       await sendPasswordResetEmail(getAuth(), values.email.trim());

//       setLoading(false);
      
//       // Notify user on success
//       Alert.alert(
//         'Success',
//         'A password reset link has been sent to your email address.',
//         [
//           { text: 'OK', onPress: () => navigation.navigate('Login') }
//         ]
//       );

    
//       } catch (error) {
//   if (error?.code === 'auth/invalid-email') {
//     setFieldError('email', 'Invalid email address');
//   }
//   else if (error?.code === 'auth/user-not-found') {
//     setFieldError('email', 'No account found with this email');
//   }
//   else if (error?.code === 'auth/invalid-credential') {
//     setFieldError('password', 'Email or password is incorrect');
//   }
//   else if (error?.code === 'auth/too-many-requests') {
//     setFieldError('password', 'Too many attempts. Try again later.');
//   }
//   else if (error?.code === 'auth/network-request-failed') {
//     setFieldError('email', 'Network error. Check your connection.');
//   }
//   else {
//     setFieldError('password', 'Login failed. Please try again.');
//   }
// }
//   finally {
//         setLoading(false)
//       }
//    }

   
//     const gotToSignup = () => {
//       navigation.navigate("Registration")

//     }

    
//   return (
//     <View style={styles.loginContainer}>
//         <View style={{alignItems: 'center'}}>
//       <Image source={require('../assets/img/locked.png')} style={styles.loginImg}/>
//       </View>
//       <Formik
//             initialValues={{
//               email: '',
//               password: '',
//             }}
//             innerRef={formikRef}
//             validationSchema={ResetPasswordSchema}
//             onSubmit={handleResetPassword}
//           >
//             {({
//               handleChange,
//               handleSubmit,
//               values,
//               errors,
//               touched,
//              setFieldError
//             }) => (
//               <>
//       <View style={styles.mainContainer}>
//         <Text style={styles.welComeText}>Reset your Password</Text>
      
//         <View style={styles.loginInputView}>
//           <Image source={UserImg} style={styles.imgInput} />
//           <TextInput keyboardType='email-address'   placeholder='Email' style={styles.loginInput}  onChangeText={(text)=>{handleChange('email')(text)
//            setFieldError('email','')
//     }} value={values.email} />
//         </View>
//           {touched.email && <Text style={styles.text}>{errors.email}</Text>}
//         { loading ? <ActivityIndicator color={Colors.primary} style={{marginTop:20}} /> :
//         <TouchableOpacity disabled={loading} style={styles.btn} onPress={handleSubmit}>
//             <Text style={styles.btnText}>Send Verification</Text>
//         </TouchableOpacity> }
//         {/* <Text style={styles.contiueText}>or contiue with</Text> */}
//       </View>
//        </>
//       )}
//       </Formik>
      
//       <TouchableOpacity onPress={()=>navigation.navigate('Login')}>
//           <Text style={styles.signupText}>Go Back</Text>
//       </TouchableOpacity>
//     </View>
//   )
// }

//  const styles = StyleSheet.create({
//     loginContainer:{
//         flex:1,
//         backgroundColor:"white",
//         justifyContent: 'center',
      
//     },
//     loginImg:{
//         width:100,
//         height:100,
//         resizeMode:"contain"
//     },
//      text: {
//       color: 'red',
//       fontSize: 12,
//       marginHorizontal: 20,
//        fontFamily:Fonts.MEDIUM
//     },
//     mainContainer:{
//         paddingHorizontal:20
//     },
//     welComeText:{
//         fontSize:22,
//         color:'black',
//         fontFamily:Fonts.BOLD,
//         textAlign: 'center',
//         marginTop:10
//     },
//     loginInputView:{
//         flexDirection:'row',
//         alignItems:'center',
//         backgroundColor:Colors.secondary,
//         paddingHorizontal:10,
//         borderRadius:10,
//         marginTop:10
//     },
//     imgInput:{
//         width:15,
//         height:15
//     },
//     loginInput:{
//         paddingHorizontal:10
//     },
//     forgetText:{
//         flexDirection:'row',
//         textAlign:'right',
//         marginTop:5,
//         fontSize:12,
//         color:"black",
//         fontFamily:Fonts.MEDIUM
//     },
//     btn:{
//         backgroundColor:Colors.primary,
//         padding:15,
//         borderRadius:10,
//         marginTop:20
//     },
//     btnText:{
//         color:"white",
//         textAlign:'center',
//         fontFamily:Fonts.MEDIUM
//     },
//     contiueText:{
//         textAlign:'center',
//         marginTop:8,
//         color:"black",
//         fontFamily:Fonts.MEDIUM
//     },
//     socialView:{
//         flexDirection:'row',
//         justifyContent:"space-evenly",
//         marginTop:20
//         },
//         bgImg:{
//             backgroundColor:Colors.secondary,
//             borderRadius:25,
//             padding:10
//         },
//         socialImg:{
//         width:35,
//         height:35
//         },
//         signupText:{
//             textAlign:'center',
//             fontSize:12,
//             fontFamily:Fonts.MEDIUM,
//             marginTop:20
//         }

// })



import { View, Text, TouchableOpacity, Image, TextInput, ActivityIndicator, Alert } from 'react-native'
import React from 'react'
import { UserImg } from '../theme/Images'
import { Formik } from 'formik';
import * as Yup from 'yup';
import { getAuth, sendPasswordResetEmail } from '@react-native-firebase/auth'
import { useFocusEffect } from '@react-navigation/native';
import { useRef, useState } from 'react';
import { StyleSheet } from "react-native";
import { Fonts, Colors } from "../theme";

export default function ForgetPassword({ navigation }) {
  const formikRef = useRef(null)
  const [loading, setLoading] = useState(false);

  // Reset form when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      formikRef.current?.resetForm();
    }, [])
  )

  const ResetPasswordSchema = Yup.object().shape({
    email: Yup.string()
      .email('* Invalid email')
      .required('* Email is required'),
  });

  const handleResetPassword = async (values, { setFieldError }) => {
    try {
      setLoading(true);

      // Trigger Firebase Password Reset Link
      await sendPasswordResetEmail(getAuth(), values.email.trim());

      setLoading(false);
      
      // Notify user on success
      Alert.alert(
        'Success',
        'A password reset link has been sent to your email address.',
        [
          { text: 'OK', onPress: () => navigation.navigate('Login') }
        ]
      );

    } catch (error) {
      setLoading(false);
      if (error?.code === 'auth/invalid-email') {
        setFieldError('email', 'Invalid email address');
      } else if (error?.code === 'auth/user-not-found') {
        setFieldError('email', 'No account found with this email');
      } else if (error?.code === 'auth/network-request-failed') {
        setFieldError('email', 'Network error. Check your connection.');
      } else if (error?.code === 'auth/too-many-requests') {
        setFieldError('email', 'Too many requests. Try again later.');
      } else {
        setFieldError('email', 'Failed to send reset link. Please try again.');
      }
    }
  }

  return (
    <View style={styles.loginContainer}>
      <View style={{ alignItems: 'center' }}>
        <Image source={require('../assets/img/locked.png')} style={styles.loginImg} />
      </View>
      
      <Formik
        initialValues={{
          email: '',
        }}
        innerRef={formikRef}
        validationSchema={ResetPasswordSchema}
        onSubmit={handleResetPassword}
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
              <Text style={styles.welComeText}>Reset your Password</Text>

              <View style={styles.loginInputView}>
                <Image source={UserImg} style={styles.imgInput} />
                <TextInput
                  keyboardType='email-address'
                  placeholder='Email'
                  style={styles.loginInput}
                  onChangeText={(text) => {
                    handleChange('email')(text)
                    setFieldError('email', '')
                  }}
                  value={values.email}
                  autoCapitalize="none"
                />
              </View>
              {touched.email && <Text style={styles.text}>{errors.email}</Text>}
              
              {loading ? (
                <ActivityIndicator color={Colors.primary} style={{ marginTop: 20 }} />
              ) : (
                <TouchableOpacity disabled={loading} style={styles.btn} onPress={handleSubmit}>
                  <Text style={styles.btnText}>Send Verification</Text>
                </TouchableOpacity>
              )}
            </View>
          </>
        )}
      </Formik>

      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.signupText}>Go Back</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  loginContainer: {
    flex: 1,
    backgroundColor: "white",
    justifyContent: 'center',
  },
  loginImg: {
    width: 100,
    height: 100,
    resizeMode: "contain"
  },
  text: {
    color: 'red',
    fontSize: 12,
    marginHorizontal: 20,
    fontFamily: Fonts.MEDIUM,
    marginTop: 5
  },
  mainContainer: {
    paddingHorizontal: 20
  },
  welComeText: {
    fontSize: 22,
    color: 'black',
    fontFamily: Fonts.BOLD,
    textAlign: 'center',
    marginTop: 10
  },
  loginInputView: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.secondary,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginTop: 20
  },
  imgInput: {
    width: 15,
    height: 15
  },
  loginInput: {
    paddingHorizontal: 10,
    flex: 1,
    color: 'black'
  },
  btn: {
    backgroundColor: Colors.primary,
    padding: 15,
    borderRadius: 10,
    marginTop: 20
  },
  btnText: {
    color: "white",
    textAlign: 'center',
    fontFamily: Fonts.MEDIUM
  },
  signupText: {
    textAlign: 'center',
    fontSize: 12,
    fontFamily: Fonts.MEDIUM,
    marginTop: 20,
    color: 'black'
  }
})