import { View, Text, TouchableOpacity, Image, TextInput, ScrollView, ActivityIndicator } from 'react-native'
import React, { useRef, useState } from 'react'
import { LoginImg, UserImg, GoogleImg, AppleImg, FacebookImg, PasswordImg , InboxImg} from '../theme/Images'
import { createUserWithEmailAndPassword, getAuth ,sendEmailVerification} from '@react-native-firebase/auth';
import { setDoc, serverTimestamp } from '@react-native-firebase/firestore';
import { userDocRef } from '../services/firestore'
import { Formik } from 'formik';
import * as Yup from 'yup';
import { Alert } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { StyleSheet } from "react-native";
import { Fonts, Colors } from "../theme";

 export default function Registration() {
     const navigation = useNavigation();
    const formikRef = useRef();
    
    const [loading,setLoading] = useState(false);

    useFocusEffect(
      React.useCallback(()=>{
        formikRef.current?.resetForm();
      },[])
    )

    const SignupSchema = Yup.object().shape({
  userName: Yup.string().required('* User Name required'),
  email: Yup.string()
    .email('* Invalid email')
    .required('* Email required'),
  password: Yup.string()
    .min(8, '* Minimum 8 characters')
    .required('* Password required'),
});

  const handleRegister = async (values) => {
     setLoading(true)
  try {
   
    const userCredential = await createUserWithEmailAndPassword(
      getAuth(),
      values.email,
      values.password
    );

    const user = userCredential.user;

    await sendEmailVerification(user);

    await setDoc(userDocRef(user.uid), {
      userName: values.userName,
      email: values.email,
      createdAt: serverTimestamp(),
    });

    // IMPORTANT: sign out AFTER Firestore write
    await getAuth().signOut();
 
    Alert.alert(
      'Email Verification',
      'Please verify your email before logging in.'
    );

    formikRef.current?.resetForm();
  } catch (error) {
    if (error.code === 'auth/email-already-in-use') {
      Alert.alert('Email already in use');
    } else if (error.code === 'auth/invalid-email') {
      Alert.alert('Invalid email');
    } else {
      Alert.alert('Registration failed',error.message || 'An error occurred');
    }
  } finally{
    setLoading(false);
  }
};

const gotToSignin = () => {
  navigation.navigate('Login');
}



  return (
    
    <View style={styles.loginContainer}>
      <ScrollView style={{flex:1}}>
      <Image source={LoginImg} style={styles.loginImg}/>
       <Formik
        initialValues={{
          userName: '',
          email: '',
          password: '',
        }}
        validationSchema={SignupSchema}
        onSubmit={handleRegister}
        innerRef={formikRef}
      >
        {({
          handleChange,
          handleSubmit,
          values,
          errors,
          touched,
          setFieldValue
        }) => (
          <>
      <View style={styles.mainContainer}>
        <Text style={styles.welComeText}>Sign up</Text>
      
        <View style={styles.loginInputView}>
          <Image source={UserImg} style={styles.imgInput} />
          <TextInput  placeholder='Username' style={styles.loginInput} onChangeText={handleChange('userName')} value={values.userName} />
        </View>
        {touched.userName && <Text style={styles.text}>{errors.userName}</Text>}
          
        <View style={styles.loginInputView}>
          <Image source={InboxImg} style={styles.imgInput} />
          <TextInput  placeholder='Email' style={styles.loginInput}  onChangeText={handleChange('email')} value={values.email} />
        </View>
         {touched.email && <Text style={styles.text}>{errors.email}</Text>}
        <View style={styles.loginInputView}>
          <Image source={PasswordImg} style={styles.imgInput} />
          <TextInput  placeholder='Password' style={styles.loginInput} onChangeText={handleChange('password')} value={values.password} secureTextEntry={true} />
        </View>
          
           {touched.password && <Text style={styles.text}>{errors.password}</Text>}
      
        <TouchableOpacity style={styles.btn} onPress={handleSubmit} disabled={loading} >
          { loading ? <ActivityIndicator color="#FFF" /> :
            <Text style={styles.btnText}>Sign Up</Text>
          }
        </TouchableOpacity>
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
      <TouchableOpacity onPress={gotToSignin}>
          <Text style={styles.signupText}>Already have an account? Sign in</Text>
      </TouchableOpacity>
       </ScrollView>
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