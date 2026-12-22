; DiMaxFlow Professional service lifecycle. Do not include stock TwinDesk hooks.
!macro customInit
  ${If} ${FileExists} "$INSTDIR\resources\app\windows\fullkvm\bin\dimaxflow-fullkvm.exe"
    nsExec::Exec '"$INSTDIR\resources\app\windows\fullkvm\bin\dimaxflow-fullkvm.exe" --stop'
    Pop $0
    ${If} $0 != "0"
      Abort "DiMaxFlow could not stop its own services. No application files were replaced."
    ${EndIf}
  ${EndIf}
!macroend

!macro customUnInstall
  ${If} ${FileExists} "$INSTDIR\resources\app\windows\fullkvm\bin\dimaxflow-fullkvm.exe"
    ${If} ${isUpdated}
      nsExec::Exec '"$INSTDIR\resources\app\windows\fullkvm\bin\dimaxflow-fullkvm.exe" --stop'
    ${Else}
      nsExec::Exec '"$INSTDIR\resources\app\windows\fullkvm\bin\dimaxflow-fullkvm.exe" --apply off'
    ${EndIf}
    Pop $0
    ${If} $0 != "0"
      Abort "DiMaxFlow could not clean up its own services. No application files were removed."
    ${EndIf}
  ${EndIf}
!macroend
